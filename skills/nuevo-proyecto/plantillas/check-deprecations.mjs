// Deprecation gate: pure analysis helpers (parse npm logs, tell direct from transitive dependencies, read the
// exceptions file) plus main(), which does the I/O through injectable deps so it is testable with node:test.
// Usage: node check-deprecations.mjs [--log npm-ci.log] [--project folder]. Read-only, except the CI summary file.
import { appendFileSync, readFileSync, realpathSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z\s+/;
const NPM_DEPRECATED = /^npm warn deprecated\s+((?:@[^/\s]+\/)?[^@\s]+)@(\S+?):\s*(.*)$/i;

function logLines(text) {
  return text.split(/\r?\n/).map((line) => line.replace(TIMESTAMP, "").trim());
}

/** @returns {{ name: string, version: string, reason: string }[]} */
export function parseNpmLog(text) {
  const seen = new Map();
  for (const line of logLines(text)) {
    const match = NPM_DEPRECATED.exec(line);
    if (!match) continue;
    const [, name, version, reason] = match;
    const key = `${name}@${version}`;
    if (!seen.has(key)) seen.set(key, { name, version, reason: reason.trim() });
  }
  return [...seen.values()];
}

/** Lines that say "npm warn deprecated" but that parseNpmLog could not interpret. */
export function unparsedDeprecations(text) {
  return logLines(text).filter((line) => /npm warn deprecated/i.test(line) && !NPM_DEPRECATED.test(line));
}

/** Deprecation lines that are not `npm warn deprecated` (Node DeprecationWarning, build tools, ...). */
export function otherDeprecationLines(text) {
  return logLines(text).filter((line) => /deprecat/i.test(line) && !/npm warn deprecated/i.test(line));
}

/** @param {{ dependencies?: object, devDependencies?: object, optionalDependencies?: object }} packageJson */
export function directDependencies(packageJson) {
  const names = new Set();
  for (const field of ["dependencies", "devDependencies", "optionalDependencies"]) {
    for (const name of Object.keys(packageJson?.[field] ?? {})) names.add(name);
  }
  return names;
}

/** True only for real calendar dates in YYYY-MM-DD form (2026-02-30 is not one). */
export function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

/** Specifiers that do not come from the npm registry (file:, link:, workspace:, git, URL). */
export function isNonRegistrySpec(spec) {
  return typeof spec === "string" && /^(file:|link:|workspace:|git\+|git:|github:|https?:)/i.test(spec.trim());
}

/** Specifier of each direct dependency, by name. */
export function directSpecs(packageJson) {
  const specs = new Map();
  for (const field of ["dependencies", "devDependencies", "optionalDependencies"]) {
    for (const [name, spec] of Object.entries(packageJson?.[field] ?? {})) specs.set(name, spec);
  }
  return specs;
}

/**
 * Installed entry of a direct dependency in a package-lock.json (v2/v3 `packages`, v1 `dependencies`).
 * For `npm:` aliases, `name` is the real package name. Returns null when the lock does not know it.
 * @returns {{ name: string, version: string } | null}
 */
export function lockEntry(lock, alias) {
  const v3 = lock?.packages?.[`node_modules/${alias}`];
  if (v3?.version) return { name: v3.name ?? alias, version: v3.version };
  const v1 = lock?.dependencies?.[alias];
  if (typeof v1?.version === "string") {
    const aliased = /^npm:((?:@[^/\s]+\/)?[^@\s]+)@(.+)$/.exec(v1.version);
    if (aliased) return { name: aliased[1], version: aliased[2] };
    return { name: alias, version: v1.version };
  }
  return null;
}

/**
 * Real package names of the direct dependencies and the version installed of each (from the lock when known).
 * @param {Set<string>} direct
 * @returns {{ names: Set<string>, installed: Map<string, string> }}
 */
export function installedDirects(lock, direct, specs = new Map()) {
  const names = new Set();
  const installed = new Map();
  for (const alias of direct) {
    const entry = isNonRegistrySpec(specs.get(alias)) ? null : lockEntry(lock, alias);
    names.add(entry?.name ?? alias);
    if (entry) installed.set(entry.name, entry.version);
  }
  return { names, installed };
}

/** Names of the top-level dependencies in an `npm ls --all --json` tree that bring `name` (never `name` itself). */
export function parentsInTree(tree, name) {
  const parents = [];
  const contains = (node) =>
    Object.entries(node?.dependencies ?? {}).some(([child, sub]) => child === name || contains(sub));
  for (const [child, sub] of Object.entries(tree?.dependencies ?? {})) {
    if (child !== name && contains(sub) && !parents.includes(child)) parents.push(child);
  }
  return parents;
}

/**
 * Line format: `package@version  # reason; hasta YYYY-MM-DD`. Blank lines and `#` comments are ignored.
 * @param {string} text
 * @param {string} today YYYY-MM-DD
 */
export function parseAllowList(text, today) {
  const active = new Map();
  const expired = [];
  const invalid = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    const match = /^((?:@[^/\s]+\/)?[^@\s]+@\S+)\s+#\s*(.*?)\s*;\s*hasta\s+(\d{4}-\d{2}-\d{2})\s*$/.exec(line);
    const until = match?.[3];
    const reason = match?.[2];
    if (!match || !reason || !until || !isRealDate(until)) {
      invalid.push(line);
      continue;
    }
    const key = match[1];
    if (until < today) expired.push({ key, reason, until });
    else active.set(key, { reason, until });
  }
  return { active, expired, invalid };
}

/**
 * Failing: direct dependencies without an active exception (expired ones included, also listed in `expired`).
 * @param {{ name: string, version: string, reason: string }[]} warnings
 * @param {Set<string>} direct
 * @param {{ active: Map<string, { reason: string, until: string }>, expired: { key: string, reason: string, until: string }[] }} allow
 * @param {Map<string, string>} [installed] installed version of each direct dependency; when known, a warning for
 *   another version of the same name is transitive. Without it, the name alone decides.
 */
export function classify(warnings, direct, allow, installed = new Map()) {
  const failing = [];
  const allowed = [];
  const transitive = [];
  const expired = [];
  for (const warning of warnings) {
    const installedVersion = installed.get(warning.name);
    if (!direct.has(warning.name) || (installedVersion !== undefined && installedVersion !== warning.version)) {
      transitive.push(warning);
      continue;
    }
    const key = `${warning.name}@${warning.version}`;
    const exception = allow.active.get(key);
    if (exception) {
      allowed.push({ ...warning, exceptionReason: exception.reason, until: exception.until });
      continue;
    }
    failing.push(warning);
    const lapsed = allow.expired.find((entry) => entry.key === key);
    if (lapsed) expired.push({ ...warning, exceptionReason: lapsed.reason, until: lapsed.until });
  }
  return { failing, allowed, transitive, expired };
}

const NPM_TIMEOUT_MS = 30_000;

function failureReason(error) {
  const stderr = error?.stderr ? String(error.stderr).trim() : "";
  if (error?.code === "ETIMEDOUT") return "timeout al consultar el registro";
  return (stderr || error?.message || "error desconocido").split("\n")[0];
}

/** Real dependencies, bound to a project folder. No shell: fixed argument arrays only. */
export function realDeps(projectDir) {
  const run = (args) =>
    execFileSync("npm", args, { cwd: projectDir, encoding: "utf8", timeout: NPM_TIMEOUT_MS, stdio: ["ignore", "pipe", "pipe"] });
  return {
    readFile(path) {
      try {
        return readFileSync(path, "utf8");
      } catch {
        return null;
      }
    },
    npmView(name, version) {
      try {
        const text = run(["view", `${name}@${version}`, "deprecated", "--json"]).trim();
        if (text === "") return { ok: true, deprecated: null };
        const value = JSON.parse(text);
        return { ok: true, deprecated: typeof value === "string" && value !== "" ? value : null };
      } catch (error) {
        return { ok: false, reason: failureReason(error) };
      }
    },
    findParents(name) {
      let text;
      try {
        text = run(["ls", name, "--all", "--json"]);
      } catch (error) {
        text = error?.stdout ? String(error.stdout) : "";
      }
      try {
        return parentsInTree(JSON.parse(text), name);
      } catch {
        return [];
      }
    },
    appendSummary(path, text) {
      appendFileSync(path, text);
    },
  };
}

function parseArgs(argv) {
  const options = { log: null, project: null, error: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--log" || arg === "--project") {
      const value = argv[++i];
      if (!value) options.error = `Falta el valor de ${arg}.`;
      else if (arg === "--log") options.log = value;
      else options.project = value;
    } else {
      options.error = `Argumento desconocido: ${arg}`;
    }
  }
  return options;
}

function readJson(deps, path) {
  const text = deps.readFile(path);
  if (text === null) return { missing: true };
  try {
    return { value: JSON.parse(text) };
  } catch {
    return { invalid: true };
  }
}

const label = (w) => `${w.name}@${w.version}`;

function buildReport({ failing, allowed, transitive, expired, others, unparsed, invalidAllow, notes, parentsOf }) {
  const lines = ["# Avisos de deprecación", ""];
  const section = (title, items) => {
    if (items.length === 0) return;
    lines.push(`## ${title}`, "", ...items, "");
  };
  section("Fallos", [
    ...failing.map((w) => {
      const lapsed = expired.find((e) => label(e) === label(w));
      return `- ${label(w)}: ${w.reason}${lapsed ? ` (excepción vencida el ${lapsed.until})` : ""}`;
    }),
    ...invalidAllow.map((line) => `- Línea inválida en .deprecations-allow: ${line}`),
  ]);
  section("Excepciones vigentes", allowed.map((w) => `- ${label(w)}: ${w.exceptionReason} (hasta ${w.until})`));
  section(
    "Transitivas",
    transitive.map((w) => {
      const parents = parentsOf(w.name);
      return `- ${label(w)}: ${w.reason} (${parents.length > 0 ? `traído por ${parents.join(", ")}` : "origen desconocido"})`;
    }),
  );
  section("Otros avisos", others.map((line) => `- ${line}`));
  section("Avisos", [
    ...(unparsed.length > 0
      ? ["- Líneas de deprecación que no se pudieron interpretar:", ...unparsed.map((line) => `  - ${line}`)]
      : []),
    ...notes.map((note) => `- ${note}`),
  ]);
  const total = failing.length + allowed.length + transitive.length + others.length;
  if (total === 0 && invalidAllow.length === 0 && unparsed.length === 0 && notes.length === 0) {
    lines.push("Sin avisos de deprecación.", "");
  }
  lines.push(`${failing.length + allowed.length} directas deprecadas, ${transitive.length} transitivas, ${others.length} otros avisos`);
  return lines.join("\n");
}

/**
 * @param {string[]} argv
 * @param {{ out: (t: string) => void, err: (t: string) => void, env: object, cwd: string, now: Date }} io
 * @param {object} [deps] overrides for readFile, npmView, findParents and appendSummary
 * @returns {number} exit code: 0 ok, 1 gate failed, 2 unusable input
 */
export function main(argv, io, deps = {}) {
  const options = parseArgs(argv);
  if (options.error) {
    io.err(options.error);
    return 2;
  }
  const projectDir = resolve(io.cwd, options.project ?? ".");
  const d = { ...realDeps(projectDir), ...deps };

  const pkg = readJson(d, join(projectDir, "package.json"));
  if (pkg.value === undefined) {
    io.err(`No se pudo leer package.json en ${projectDir}: ${pkg.missing ? "no existe" : "no es un JSON válido"}.`);
    return 2;
  }
  const direct = directDependencies(pkg.value);
  const today = io.now.toISOString().slice(0, 10);
  const allow = parseAllowList(d.readFile(join(projectDir, ".deprecations-allow")) ?? "", today);

  let warnings = [];
  let others = [];
  let unparsed = [];
  const notes = [];
  let parentsOf = () => [];
  const lock = readJson(d, join(projectDir, "package-lock.json"));
  const specs = directSpecs(pkg.value);

  if (options.log) {
    const log = d.readFile(resolve(io.cwd, options.log));
    if (log === null) {
      io.err(`No se pudo leer el log: ${options.log}`);
      return 2;
    }
    warnings = parseNpmLog(log);
    others = otherDeprecationLines(log);
    unparsed = unparsedDeprecations(log);
    const cache = new Map();
    parentsOf = (name) => {
      if (!cache.has(name)) cache.set(name, d.findParents(name));
      return cache.get(name);
    };
  } else {
    if (lock.value === undefined) {
      notes.push("sin package-lock.json: no se pudo comprobar");
    } else {
      for (const name of [...direct].sort()) {
        if (isNonRegistrySpec(specs.get(name))) {
          notes.push(`${name}: no es del registro de npm, se omite`);
          continue;
        }
        const entry = lockEntry(lock.value, name);
        if (!entry) {
          notes.push(`${name}: no está en package-lock.json, se omite`);
          continue;
        }
        const { name: realName, version } = entry;
        const result = d.npmView(realName, version);
        if (!result.ok) notes.push(`${realName}@${version}: no se pudo consultar el registro (${result.reason})`);
        else if (result.deprecated) warnings.push({ name: realName, version, reason: result.deprecated });
      }
    }
  }

  const { names, installed } = installedDirects(lock.value, direct, specs);
  const { failing, allowed, transitive, expired } = classify(warnings, names, allow, installed);
  const report = buildReport({ failing, allowed, transitive, expired, others, unparsed, invalidAllow: allow.invalid, notes, parentsOf });
  io.out(report);
  const summaryPath = io.env?.GITHUB_STEP_SUMMARY;
  if (options.log && summaryPath) d.appendSummary(summaryPath, report + "\n");
  return failing.length > 0 || allow.invalid.length > 0 ? 1 : 0;
}

// Run only when executed, not when the tests import main().
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  process.exitCode = main(process.argv.slice(2), {
    out: (text) => process.stdout.write(text + "\n"),
    err: (text) => process.stderr.write(text + "\n"),
    env: process.env,
    cwd: process.cwd(),
    now: new Date(),
  });
}
