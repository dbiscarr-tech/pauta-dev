import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  classify,
  directDependencies,
  installedDirects,
  isRealDate,
  main,
  otherDeprecationLines,
  parseAllowList,
  parseNpmLog,
  parentsInTree,
  unparsedDeprecations,
} from "./check-deprecations.mjs";

// Real lines from the CI logs of two real projects.
const LOG = [
  "npm warn deprecated @esbuild-kit/core-utils@3.3.2: Merged into tsx: https://tsx.hirok.io",
  "2026-11-01T02:36:24.9673136Z npm warn deprecated eslint@9.39.5: This version is no longer supported. Please see https://eslint.org/version-support for other options.",
  "npm warn deprecated glob@7.2.3: Old versions of glob are not supported, and contain widely publicized security vulnerabilities, which have been fixed in the current version. Please update. Support for old versions may be purchased (at exorbitant rates) by contacting i@izs.me",
  "npm WARN deprecated lodash.isequal@4.5.0: This package is deprecated. Use require('node:util').isDeepStrictEqual instead.",
  "npm warn deprecated glob@7.2.3: Old versions of glob are not supported",
  "added 900 packages in 20s",
].join("\n");

test("parseNpmLog reads scoped names, timestamps and the legacy WARN prefix", () => {
  const found = parseNpmLog(LOG);
  const keys = found.map((w) => `${w.name}@${w.version}`);
  assert.deepEqual(keys, [
    "@esbuild-kit/core-utils@3.3.2",
    "eslint@9.39.5",
    "glob@7.2.3",
    "lodash.isequal@4.5.0",
  ]);
  assert.equal(found[0]?.reason, "Merged into tsx: https://tsx.hirok.io");
});

test("parseNpmLog deduplicates by name@version", () => {
  assert.equal(parseNpmLog(LOG).filter((w) => w.name === "glob").length, 1);
});

test("unparsedDeprecations returns malformed npm deprecated lines", () => {
  const text = `${LOG}\nnpm warn deprecated something odd without a version`;
  assert.deepEqual(unparsedDeprecations(text), ["npm warn deprecated something odd without a version"]);
  assert.deepEqual(unparsedDeprecations(LOG), []);
});

test("otherDeprecationLines returns non-npm deprecation lines only", () => {
  const text = `${LOG}\n2026-11-01T02:40:00.1Z (node:1234) [DEP0040] DeprecationWarning: The punycode module is deprecated.`;
  assert.deepEqual(otherDeprecationLines(text), [
    "(node:1234) [DEP0040] DeprecationWarning: The punycode module is deprecated.",
  ]);
});

test("directDependencies merges the three fields and tolerates missing ones", () => {
  const direct = directDependencies({ dependencies: { a: "1" }, optionalDependencies: { b: "1" } });
  assert.deepEqual([...direct].sort(), ["a", "b"]);
  assert.equal(directDependencies({ devDependencies: { eslint: "^9" } }).has("eslint"), true);
  assert.equal(directDependencies({}).size, 0);
});

test("parseAllowList: active, expired, equal to today, invalid, comments and blanks", () => {
  const text = [
    "# comment",
    "",
    "eslint@9.39.5  # waiting for the v10 migration; hasta 2026-12-31",
    "@esbuild-kit/core-utils@3.3.2  # merged into tsx; hasta 2026-11-01",
    "old@1.0.0  # was fine; hasta 2026-01-01",
    "nodate@1.0.0  # no date here",
    "noreason@1.0.0",
  ].join("\n");
  const { active, expired, invalid } = parseAllowList(text, "2026-11-01");
  assert.deepEqual([...active.keys()], ["eslint@9.39.5", "@esbuild-kit/core-utils@3.3.2"]);
  assert.deepEqual(active.get("eslint@9.39.5"), { reason: "waiting for the v10 migration", until: "2026-12-31" });
  assert.deepEqual(expired, [{ key: "old@1.0.0", reason: "was fine", until: "2026-01-01" }]);
  assert.deepEqual(invalid, ["nodate@1.0.0  # no date here", "noreason@1.0.0"]);
});

test("classify splits failing, allowed, transitive and expired", () => {
  const warnings = parseNpmLog(LOG);
  const direct = new Set(["eslint", "lodash.isequal"]);
  const allow = parseAllowList(
    "eslint@9.39.5  # migration pending; hasta 2026-12-31\nlodash.isequal@4.5.0  # replaced soon; hasta 2026-01-01",
    "2026-11-01",
  );
  const result = classify(warnings, direct, allow);
  assert.deepEqual(result.allowed.map((w) => w.name), ["eslint"]);
  assert.equal(result.allowed[0]?.until, "2026-12-31");
  assert.deepEqual(result.failing.map((w) => w.name), ["lodash.isequal"]);
  assert.deepEqual(result.expired.map((w) => w.name), ["lodash.isequal"]);
  assert.deepEqual(result.transitive.map((w) => w.name), ["@esbuild-kit/core-utils", "glob"]);
});

// --- main(): I/O with fake deps, no network and no real npm ---

const PROJECT = "/p";
const NOW = new Date("2026-11-01T10:00:00Z");

function run(argv, files, extra = {}) {
  const out = [];
  const err = [];
  const summary = [];
  const deps = {
    readFile: (path) => files[path] ?? null,
    npmView: () => ({ ok: true, deprecated: null }),
    findParents: () => [],
    appendSummary: (path, text) => summary.push({ path, text }),
    ...extra.deps,
  };
  const io = { out: (t) => out.push(t), err: (t) => err.push(t), env: extra.env ?? {}, cwd: PROJECT, now: NOW };
  const code = main(argv, io, deps);
  return { code, out: out.join("\n"), err: err.join("\n"), summary };
}

const pkg = (deps) => JSON.stringify({ dependencies: deps });
const ESLINT_LINE =
  "npm warn deprecated eslint@9.39.5: This version is no longer supported. Please see https://eslint.org/version-support for other options.";
const GLOB_LINE = "npm warn deprecated glob@7.2.3: Old versions of glob are not supported";

test("main --log: a deprecated direct dependency fails and names package, version and reason", () => {
  const r = run(["--log", "ci.log"], { "/p/package.json": pkg({ eslint: "^9" }), "/p/ci.log": `${ESLINT_LINE}\n${GLOB_LINE}` });
  assert.equal(r.code, 1);
  assert.match(r.out, /eslint@9\.39\.5: This version is no longer supported/);
  assert.match(r.out, /1 directas deprecadas, 1 transitivas, 0 otros avisos/);
});

test("main --log: only transitives pass and list who brings them", () => {
  const r = run(
    ["--log", "ci.log"],
    { "/p/package.json": pkg({ exceljs: "^4" }), "/p/ci.log": GLOB_LINE },
    { deps: { findParents: (name) => (name === "glob" ? ["exceljs", "archiver"] : []) } },
  );
  assert.equal(r.code, 0);
  assert.match(r.out, /glob@7\.2\.3.*traído por exceljs, archiver/);
});

test("main --log: unknown origin and unparsed lines are warnings only", () => {
  const log = `${GLOB_LINE}\nnpm warn deprecated odd line`;
  const r = run(["--log", "ci.log"], { "/p/package.json": pkg({}), "/p/ci.log": log });
  assert.equal(r.code, 0);
  assert.match(r.out, /origen desconocido/);
  assert.match(r.out, /Líneas de deprecación que no se pudieron interpretar/);
});

test("main --log: other deprecation lines are listed", () => {
  const r = run(["--log", "ci.log"], {
    "/p/package.json": pkg({}),
    "/p/ci.log": "(node:1) [DEP0040] DeprecationWarning: The punycode module is deprecated.",
  });
  assert.equal(r.code, 0);
  assert.match(r.out, /Otros avisos/);
  assert.match(r.out, /punycode/);
});

test("main --log: an active exception passes and is listed", () => {
  const r = run(["--log", "ci.log"], {
    "/p/package.json": pkg({ eslint: "^9" }),
    "/p/ci.log": ESLINT_LINE,
    "/p/.deprecations-allow": "eslint@9.39.5  # waiting for v10; hasta 2026-12-31",
  });
  assert.equal(r.code, 0);
  assert.match(r.out, /Excepciones vigentes/);
  assert.match(r.out, /eslint@9\.39\.5: waiting for v10 \(hasta 2026-12-31\)/);
});

test("main --log: an expired exception fails and says so", () => {
  const r = run(["--log", "ci.log"], {
    "/p/package.json": pkg({ eslint: "^9" }),
    "/p/ci.log": ESLINT_LINE,
    "/p/.deprecations-allow": "eslint@9.39.5  # waiting for v10; hasta 2026-10-01",
  });
  assert.equal(r.code, 1);
  assert.match(r.out, /excepción vencida el 2026-10-01/);
});

test("main --log: an invalid allow-list line fails and is listed", () => {
  const r = run(["--log", "ci.log"], {
    "/p/package.json": pkg({}),
    "/p/ci.log": "added 1 package",
    "/p/.deprecations-allow": "broken line",
  });
  assert.equal(r.code, 1);
  assert.match(r.out, /broken line/);
});

test("main --log: a clean log passes with the no-warnings message", () => {
  const r = run(["--log", "ci.log"], { "/p/package.json": pkg({}), "/p/ci.log": "added 900 packages in 20s" });
  assert.equal(r.code, 0);
  assert.match(r.out, /Sin avisos de deprecación\./);
});

test("main --log: GITHUB_STEP_SUMMARY receives the same text", () => {
  const r = run(
    ["--log", "ci.log"],
    { "/p/package.json": pkg({}), "/p/ci.log": GLOB_LINE },
    { env: { GITHUB_STEP_SUMMARY: "/tmp/summary.md" } },
  );
  assert.equal(r.summary.length, 1);
  assert.equal(r.summary[0].path, "/tmp/summary.md");
  assert.equal(r.summary[0].text.trim(), r.out.trim());
});

test("main: missing log or unreadable package.json exit with 2", () => {
  const noLog = run(["--log", "missing.log"], { "/p/package.json": pkg({}) });
  assert.equal(noLog.code, 2);
  assert.match(noLog.err, /missing\.log/);
  assert.equal(run(["--log", "ci.log"], { "/p/ci.log": "" }).code, 2);
  assert.equal(run(["--log", "ci.log"], { "/p/package.json": "{nope", "/p/ci.log": "" }).code, 2);
});

const LOCK = JSON.stringify({ packages: { "node_modules/eslint": { version: "9.39.5" } } });

test("main local: a deprecated direct dependency fails", () => {
  const r = run([], { "/p/package.json": pkg({ eslint: "^9" }), "/p/package-lock.json": LOCK }, {
    deps: { npmView: (name, version) => ({ ok: true, deprecated: `${name}@${version} is old` }) },
  });
  assert.equal(r.code, 1);
  assert.match(r.out, /eslint@9\.39\.5: eslint@9\.39\.5 is old/);
});

test("main local: a registry failure warns and does not fail", () => {
  const r = run([], { "/p/package.json": pkg({ eslint: "^9" }), "/p/package-lock.json": LOCK }, {
    deps: { npmView: () => ({ ok: false, reason: "ENOTFOUND" }) },
  });
  assert.equal(r.code, 0);
  assert.match(r.out, /ENOTFOUND/);
});

test("main local: a dependency missing from the lock is skipped with a warning", () => {
  const r = run([], { "/p/package.json": pkg({ other: "^1" }), "/p/package-lock.json": LOCK });
  assert.equal(r.code, 0);
  assert.match(r.out, /other/);
});

test("main local: without package-lock.json it warns and passes", () => {
  const r = run([], { "/p/package.json": pkg({ eslint: "^9" }) });
  assert.equal(r.code, 0);
  assert.match(r.out, /sin package-lock\.json: no se pudo comprobar/);
});

test("main local: an exception covers a deprecated direct dependency", () => {
  const r = run([], {
    "/p/package.json": pkg({ eslint: "^9" }),
    "/p/package-lock.json": LOCK,
    "/p/.deprecations-allow": "eslint@9.39.5  # waiting; hasta 2026-12-31",
  }, { deps: { npmView: () => ({ ok: true, deprecated: "old" }) } });
  assert.equal(r.code, 0);
  assert.match(r.out, /Excepciones vigentes/);
});

// --- the script as a real process ---

const SCRIPT = fileURLToPath(new URL("./check-deprecations.mjs", import.meta.url));

function snapshot(dir) {
  return readdirSync(dir).sort().map((name) => `${name}:${statSync(join(dir, name)).mtimeMs}:${readFileSync(join(dir, name), "utf8")}`);
}

function runProcess(log, packageJson) {
  const project = mkdtempSync(join(tmpdir(), "deprecations-project-"));
  const logDir = mkdtempSync(join(tmpdir(), "deprecations-log-"));
  try {
    writeFileSync(join(project, "package.json"), packageJson);
    const logFile = join(logDir, "npm-ci.log");
    writeFileSync(logFile, log);
    const before = snapshot(project);
    let code = 0;
    try {
      execFileSync(process.execPath, [SCRIPT, "--log", logFile, "--project", project], { stdio: "pipe", env: { PATH: process.env.PATH } });
    } catch (error) {
      code = error.status;
    }
    assert.deepEqual(snapshot(project), before, "the script must not create or modify files");
    return code;
  } finally {
    rmSync(project, { recursive: true, force: true });
    rmSync(logDir, { recursive: true, force: true });
  }
}

test("process: exit 1 with a deprecated direct dependency, without touching the project", () => {
  assert.equal(runProcess(ESLINT_LINE, pkg({ eslint: "^9" })), 1);
});

test("process: exit 0 with only transitives, without touching the project", () => {
  assert.equal(runProcess(GLOB_LINE, pkg({ eslint: "^9" })), 0);
});

// --- review fixes: installed version, aliases, lock v1, non-registry specs, dates, parents, summary ---

test("classify: another version of a direct dependency's name is transitive; the installed one fails", () => {
  const direct = new Set(["glob"]);
  const allow = parseAllowList("", "2026-11-01");
  const installed = new Map([["glob", "11.0.0"]]);
  const old = { name: "glob", version: "7.2.3", reason: "old" };
  const current = { name: "glob", version: "11.0.0", reason: "old too" };
  const first = classify([old], direct, allow, installed);
  assert.deepEqual(first.failing, []);
  assert.deepEqual(first.transitive, [old]);
  assert.deepEqual(classify([current], direct, allow, installed).failing, [current]);
  // Without the installed version, the name alone decides.
  assert.deepEqual(classify([old], direct, allow).failing, [old]);
});

test("main --log: glob@^11 direct with glob@7.2.3 transitive passes; deprecated installed version fails", () => {
  const lock = JSON.stringify({ packages: { "node_modules/glob": { version: "11.0.0" } } });
  const files = { "/p/package.json": pkg({ glob: "^11" }), "/p/package-lock.json": lock, "/p/ci.log": GLOB_LINE };
  assert.equal(run(["--log", "ci.log"], files).code, 0);
  const installedLine = "npm warn deprecated glob@11.0.0: nope";
  assert.equal(run(["--log", "ci.log"], { ...files, "/p/ci.log": installedLine }).code, 1);
});

const ALIAS_LOCK = JSON.stringify({ packages: { "node_modules/foo": { name: "bar", version: "1.0.0" } } });

test("main local: an npm: alias is queried with its real name", () => {
  const calls = [];
  const r = run([], { "/p/package.json": pkg({ foo: "npm:bar@1.0.0" }), "/p/package-lock.json": ALIAS_LOCK }, {
    deps: { npmView: (name, version) => (calls.push(`${name}@${version}`), { ok: true, deprecated: "old" }) },
  });
  assert.deepEqual(calls, ["bar@1.0.0"]);
  assert.equal(r.code, 1);
  assert.match(r.out, /bar@1\.0\.0: old/);
});

test("main --log: a warning for the real package of an alias counts as direct", () => {
  const r = run(["--log", "ci.log"], {
    "/p/package.json": pkg({ foo: "npm:bar@1.0.0" }),
    "/p/package-lock.json": ALIAS_LOCK,
    "/p/ci.log": "npm warn deprecated bar@1.0.0: old",
  });
  assert.equal(r.code, 1);
  assert.match(r.out, /Fallos/);
});

test("main local: lockfile v1 is read", () => {
  const lock = JSON.stringify({ lockfileVersion: 1, dependencies: { eslint: { version: "9.39.5" }, foo: { version: "npm:bar@2.0.0" } } });
  const calls = [];
  const r = run([], { "/p/package.json": pkg({ eslint: "^9", foo: "npm:bar@2.0.0" }), "/p/package-lock.json": lock }, {
    deps: { npmView: (name, version) => (calls.push(`${name}@${version}`), { ok: true, deprecated: null }) },
  });
  assert.deepEqual(calls, ["eslint@9.39.5", "bar@2.0.0"]);
  assert.equal(r.code, 0);
});

test("main local: non-registry specifiers are skipped with an accurate note", () => {
  const specs = { a: "file:../a", b: "link:../b", c: "workspace:*", d: "git+https://x/y.git", e: "https://x/y.tgz", f: "^1" };
  const calls = [];
  const r = run([], { "/p/package.json": pkg(specs), "/p/package-lock.json": LOCK }, {
    deps: { npmView: (name) => (calls.push(name), { ok: true, deprecated: null }) },
  });
  assert.equal(calls.length, 0);
  for (const name of ["a", "b", "c", "d", "e"]) assert.match(r.out, new RegExp(`${name}: no es del registro de npm, se omite`));
  assert.match(r.out, /f: no está en package-lock\.json, se omite/);
  assert.doesNotMatch(r.out, /a: no está en package-lock/);
});

test("isRealDate and parseAllowList reject dates that do not exist", () => {
  assert.equal(isRealDate("2026-02-28"), true);
  assert.equal(isRealDate("2028-02-29"), true);
  assert.equal(isRealDate("2026-02-30"), false);
  assert.equal(isRealDate("2026-13-45"), false);
  const text = "a@1.0.0  # x; hasta 2026-02-30\nb@1.0.0  # x; hasta 2026-13-45\nc@1.0.0  # x; hasta 2026-12-31";
  const { active, invalid } = parseAllowList(text, "2026-11-01");
  assert.deepEqual([...active.keys()], ["c@1.0.0"]);
  assert.deepEqual(invalid, ["a@1.0.0  # x; hasta 2026-02-30", "b@1.0.0  # x; hasta 2026-13-45"]);
});

test("parentsInTree lists the direct dependencies that bring the package, never the package itself", () => {
  const tree = {
    dependencies: {
      a: { dependencies: { x: { dependencies: { b: {} } } } },
      b: { dependencies: { c: {} } },
      c: {},
      d: { dependencies: { b: {} } },
    },
  };
  assert.deepEqual(parentsInTree(tree, "b"), ["a", "d"]);
  assert.deepEqual(parentsInTree({ dependencies: { b: { dependencies: { b: {} } } } }, "b"), []);
  assert.deepEqual(parentsInTree({}, "b"), []);
});

test("installedDirects ignores the lock for non-registry specs", () => {
  const lock = { packages: { "node_modules/a": { version: "1.0.0" } } };
  const { names, installed } = installedDirects(lock, new Set(["a"]), new Map([["a", "file:../a"]]));
  assert.deepEqual([...names], ["a"]);
  assert.equal(installed.size, 0);
});

test("main local: GITHUB_STEP_SUMMARY is not written", () => {
  const r = run([], { "/p/package.json": pkg({ eslint: "^9" }), "/p/package-lock.json": LOCK }, {
    env: { GITHUB_STEP_SUMMARY: "/tmp/summary.md" },
  });
  assert.equal(r.summary.length, 0);
});
