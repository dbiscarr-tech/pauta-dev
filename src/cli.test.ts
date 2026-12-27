import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { main, type Io } from "./cli.ts";
import type { Manifest } from "./domain/plan.ts";
import { loadCatalog } from "./setup.ts";

const catalog = loadCatalog();
let home: string;

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "ia_dev-cli-"));
});
afterEach(() => rmSync(home, { recursive: true, force: true }));

function run(argv: string[], options: { interactive?: boolean; answers?: (string | null)[]; env?: Record<string, string>; root?: string } = {}) {
  const out: string[] = [];
  const err: string[] = [];
  const questions: string[] = [];
  const answers = [...(options.answers ?? [])];
  const io: Io = {
    out: (text) => out.push(text),
    err: (text) => err.push(text),
    interactive: options.interactive ?? false,
    ask: (question) => {
      questions.push(question);
      if (answers.length === 0) throw new Error(`unexpected question: ${question}`);
      return Promise.resolve(answers.shift() ?? null);
    },
    environment: { env: options.env ?? {}, home, root: options.root },
    catalog: options.root ? loadCatalog(options.root) : catalog,
    now: new Date(2026, 9, 25, 9, 0, 0),
  };
  return main(argv, io).then((code) => ({ code, out: out.join("\n"), err: err.join("\n"), questions }));
}

const nothingWritten = () => assert.deepEqual(readdirSync(home), []);
const codexRules = () => join(home, ".codex", "AGENTS.md");

test("an unknown agent fails listing the valid ones and writes nothing", async () => {
  const { code, err } = await run(["setup", "--agente", "vim"]);
  assert.equal(code, 1);
  assert.match(err, /Unknown agent: vim\. The valid ones are: .*claude-code.*windsurf/);
  nothingWritten();
});

test("an unknown profile fails listing the available ones", async () => {
  const { code, err } = await run(["setup", "--perfil", "equipo", "--agente", "codex"]);
  assert.equal(code, 1);
  assert.match(err, /Unknown profile: equipo\. The available ones are: .*base.*personal|.*personal.*base/);
  nothingWritten();
});

test("--yes requires naming the agents", async () => {
  const { code, err } = await run(["setup", "--yes"]);
  assert.equal(code, 1);
  assert.match(err, /--yes requires naming the agents/);
  nothingWritten();
});

test("--dry-run shows the plan and writes nothing", async () => {
  const { code, out } = await run(["setup", "--agente", "codex", "--dry-run"]);
  assert.equal(code, 0);
  assert.match(out, /Codex — ~\/\.codex \(default\)/);
  assert.match(out, /create\s+~\/\.codex\/AGENTS\.md/);
  nothingWritten();
});

test("without a terminal and without --yes it shows the plan, writes nothing and exits 1", async () => {
  const { code, out, err } = await run(["setup", "--agente", "codex"]);
  assert.equal(code, 1);
  assert.match(out, /pauta-dev .* plan/);
  assert.match(err, /Approval is missing/);
  nothingWritten();
});

test("--yes with explicit agents installs and says to restart them", async () => {
  const { code, out } = await run(["setup", "--agente", "codex", "--agente", "claude-code", "--yes"]);
  assert.equal(code, 0);
  const read = (file: string): string => readFileSync(new URL(`../global/${file}`, import.meta.url), "utf8");
  assert.equal(readFileSync(codexRules(), "utf8"), `${read("METODO.md").replace(/\n+$/, "")}\n\n${read("CLAUDE.md")}`);
  assert.ok(existsSync(join(home, ".agents", "skills", "revisar-cambio", "SKILL.md")));
  assert.ok(existsSync(join(home, ".claude", "standards", "README.md")));
  assert.ok(existsSync(join(home, ".ia_dev", "manifiesto.json")));
  assert.match(out, /Done in Codex, Claude Code\. Restart them/);
});

test("a second run has nothing to write and asks no approval", async () => {
  await run(["setup", "--agente", "codex", "--yes"]);
  const { code, out, questions } = await run(["setup", "--agente", "codex"], { interactive: true, answers: [""] });
  assert.equal(code, 0);
  assert.match(out, /Everything is up to date/);
  assert.deepEqual(questions, [`Which profile? (Enter: personal)\n  1. personal: Todo: el método, las preferencias del autor, los estándares, las skills, los comandos y los permisos.\n  2. base: El método, los estándares y las skills genéricas, sin preferencias personales ni el modelo de venta.\n> `]);
});

test("interactive: detected agents are marked but not selected, and nothing is chosen for the user", async () => {
  mkdirSync(join(home, ".codex"));
  mkdirSync(join(home, ".cursor"));
  const { code, err, questions } = await run(["setup"], { interactive: true, answers: [""] });
  assert.equal(code, 0);
  assert.match(questions[0] ?? "", /\d\. Codex \(detected\)/);
  assert.match(questions[0] ?? "", /\d\. Cursor \(detected\)/);
  assert.match(questions[0] ?? "", /\d\. Claude Code\n/);
  assert.match(err, /You chose no agents/);
});

test("interactive: choosing agents and approving installs them", async () => {
  const index = catalog.adapters.findIndex((adapter) => adapter.id === "codex") + 1;
  const { code } = await run(["setup"], { interactive: true, answers: ["9", String(index), "", "y"] });
  assert.equal(code, 0);
  assert.ok(existsSync(codexRules()));
});

test("interactive: a Spanish yes (\"sí\") still approves the plan", async () => {
  const { code } = await run(["setup", "--agente", "codex", "--perfil", "base"], { interactive: true, answers: ["sí"] });
  assert.equal(code, 0);
  assert.ok(existsSync(codexRules()));
});

test("interactive: rejecting the plan writes nothing and exits 0", async () => {
  const { code, out } = await run(["setup", "--agente", "codex", "--perfil", "base"], { interactive: true, answers: ["n"] });
  assert.equal(code, 0);
  assert.match(out, /Not applied/);
  nothingWritten();
});

test("interactive: Ctrl-C at any question writes nothing and exits 0", async () => {
  for (const answers of [[null], ["1", null], ["1", "", null]]) {
    const { code, out } = await run(["setup"], { interactive: true, answers });
    assert.equal(code, 0);
    assert.match(out, /Cancelled/);
    nothingWritten();
  }
});

test("base installs the method without the personal rules", async () => {
  await run(["setup", "--agente", "codex", "--perfil", "base", "--yes"]);
  assert.equal(readFileSync(codexRules(), "utf8"), readFileSync(new URL("../global/METODO.md", import.meta.url), "utf8"));
  assert.ok(existsSync(join(home, ".agents", "skills", "revisar-cambio", "SKILL.md")));
  assert.equal(existsSync(join(home, ".agents", "skills", "nuevo-proyecto")), false);
});

test("the agent profile: CODEX_HOME moves the rules and ~/.codex stays untouched", async () => {
  const { out } = await run(["setup", "--agente", "codex", "--yes"], { env: { CODEX_HOME: join(home, ".codex-cliente") } });
  assert.match(out, /Codex — ~\/\.codex-cliente \(from CODEX_HOME\)/);
  assert.ok(existsSync(join(home, ".codex-cliente", "AGENTS.md")));
  assert.equal(existsSync(join(home, ".codex")), false);
});

test("Windsurf gets the pointer written and Cursor gets it as a pending manual step", async () => {
  mkdirSync(join(home, ".codeium", "windsurf", "memories"), { recursive: true });
  writeFileSync(join(home, ".codeium", "windsurf", "memories", "global_rules.md"), "mis reglas\n");
  const { out } = await run(["setup", "--agente", "windsurf", "--agente", "cursor", "--yes"]);
  assert.equal(
    readFileSync(join(home, ".codeium", "windsurf", "memories", "global_rules.md"), "utf8"),
    `Antes de cada tarea, lee y sigue las reglas globales de ${home}/.codeium/windsurf/ia_dev/AGENTS.md.\n`,
  );
  assert.equal(readFileSync(join(home, ".ia_dev", "respaldos", "20261025-090000", ".codeium", "windsurf", "memories", "global_rules.md"), "utf8"), "mis reglas\n");
  assert.ok(existsSync(join(home, ".cursor", "ia_dev", "AGENTS.md")));
  assert.match(out, /Backups: 1 file copied to ~\/\.ia_dev\/respaldos\/20261025-090000$/m);
  assert.ok(out.includes(`Pending:\n  Cursor: paste in Customize → Rules (user rules): "Antes de cada tarea, lee y sigue las reglas globales de ${home}/.cursor/ia_dev/AGENTS.md."`));
});

test("Codex warns when AGENTS.override.md hides the rules", async () => {
  mkdirSync(join(home, ".codex"));
  writeFileSync(join(home, ".codex", "AGENTS.override.md"), "temporal\n");
  const { out } = await run(["setup", "--agente", "codex", "--dry-run"]);
  assert.match(out, /Warnings:\n {2}Codex: AGENTS\.override\.md exists and hides AGENTS\.md/);
});

test("agents without pauta-dev permissions get the reminder", async () => {
  const { out } = await run(["setup", "--agente", "cursor", "--agente", "opencode", "--dry-run"]);
  assert.match(out, /Permissions: pauta-dev does not ship them for Cursor; set them up following "Permissions of the other agents" in the pauta-dev README/);
});

test("Codex and Gemini CLI get their permissions in their own file and keep the user's settings", async () => {
  mkdirSync(join(home, ".codex"), { recursive: true });
  writeFileSync(join(home, ".codex", "config.toml"), 'model = "x"\n');
  mkdirSync(join(home, ".gemini"), { recursive: true });
  writeFileSync(join(home, ".gemini", "settings.json"), "{}\n");
  const { code, out } = await run(["setup", "--agente", "codex", "--agente", "gemini-cli", "--yes"]);
  assert.equal(code, 0);
  assert.doesNotMatch(out, /Permissions: pauta-dev does not ship them for (Codex|Gemini)/);
  assert.match(readFileSync(join(home, ".codex", "rules", "ia_dev.rules"), "utf8"), /prefix_rule/);
  assert.match(readFileSync(join(home, ".gemini", "policies", "ia_dev.toml"), "utf8"), /\[\[rule\]\]/);
  assert.equal(readFileSync(join(home, ".codex", "config.toml"), "utf8"), 'model = "x"\n');
  assert.equal(readFileSync(join(home, ".gemini", "settings.json"), "utf8"), "{}\n");
});

test("a new version with the same files asks to record it, and then everything is up to date", async () => {
  await run(["setup", "--agente", "codex", "--yes"]);
  const manifest = join(home, ".ia_dev", "manifiesto.json");
  writeFileSync(manifest, readFileSync(manifest, "utf8").replaceAll(`"version": "${catalog.version}"`, '"version": "0.0.9"'));
  const { code, out } = await run(["setup", "--agente", "codex", "--yes"]);
  assert.equal(code, 0);
  assert.match(out, /only the record of what is installed is updated/);
  assert.ok(readFileSync(manifest, "utf8").includes(`"version": "${catalog.version}"`));
  assert.match((await run(["setup", "--agente", "codex", "--dry-run"])).out, /Everything is up to date/);
});

test("a malformed manifest gives a message, not a stack trace", async () => {
  mkdirSync(join(home, ".ia_dev"));
  writeFileSync(join(home, ".ia_dev", "manifiesto.json"), "{roto");
  const { code, err } = await run(["setup", "--agente", "codex", "--dry-run"]);
  assert.equal(code, 1);
  assert.match(err, /manifiesto\.json cannot be read .*Fix it or delete it/);
});

test("a blocked agent makes --yes exit 1 and says it was not installed", async () => {
  mkdirSync(join(home, ".codex", "AGENTS.md"), { recursive: true });
  const { code, out } = await run(["setup", "--agente", "codex", "--agente", "claude-code", "--yes"]);
  assert.equal(code, 1);
  assert.match(out, /Not installed in Codex: blocked/);
  assert.match(out, /Done in Claude Code\./);
  assert.match(out, /~\/\.codex\/AGENTS\.md: it is not a file/);
});

test("paths inside a blocking reason are shown with ~", async () => {
  mkdirSync(join(home, ".codex"));
  writeFileSync(join(home, "otro.md"), "x");
  symlinkSync(join(home, "otro.md"), join(home, ".codex", "AGENTS.md"));
  const { out } = await run(["setup", "--agente", "codex", "--dry-run"]);
  assert.ok(out.includes("~/.codex/AGENTS.md: it is a link to ~/otro.md, which is not from pauta-dev"), out);
});

test("--version and --help", async () => {
  assert.equal((await run(["--version"])).out, catalog.version);
  assert.match((await run(["--help"])).out, /Usage: pauta-dev setup/);
  assert.equal((await run(["borrar"])).code, 1);
});

function tree(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort()
    .map((path) => `${path}:${readFileSync(path, "utf8")}`);
}

test("doctor right after setup says everything is up to date and exits 0", async () => {
  await run(["setup", "--agente", "codex", "--yes"]);
  const { code, out } = await run(["doctor"]);
  assert.equal(code, 0);
  assert.match(out, /Everything is up to date/);
});

test("doctor lists an edited file, exits 1 and leaves the file as it was", async () => {
  await run(["setup", "--agente", "codex", "--yes"]);
  writeFileSync(codexRules(), "my own rules\n");
  const { code, out } = await run(["doctor"]);
  assert.equal(code, 1);
  assert.match(out, /edited\s+~\/\.codex\/AGENTS\.md/);
  assert.match(out, /pauta-dev setup --dry-run/);
  assert.equal(readFileSync(codexRules(), "utf8"), "my own rules\n");
});

test("doctor lists a deleted file as missing and exits 1", async () => {
  await run(["setup", "--agente", "codex", "--yes"]);
  rmSync(codexRules());
  const { code, out } = await run(["doctor"]);
  assert.equal(code, 1);
  assert.match(out, /missing\s+~\/\.codex\/AGENTS\.md/);
  assert.equal(existsSync(codexRules()), false);
});

test("doctor lists a file the package would now install differently as outdated", async () => {
  await run(["setup", "--agente", "codex", "--yes"]);
  const manifestPath = join(home, ".ia_dev", "manifiesto.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as Manifest;
  // Simulate an older package: disk and manifest agree on content the current package no longer ships.
  writeFileSync(codexRules(), "older rules\n");
  manifest.secciones["codex"]!.archivos[codexRules()] = createHash("sha256").update("older rules\n").digest("hex");
  writeFileSync(manifestPath, JSON.stringify(manifest));
  const { code, out } = await run(["doctor"]);
  assert.equal(code, 1);
  assert.match(out, /outdated\s+~\/\.codex\/AGENTS\.md/);
});

test("a package without products/ installs the rest of personal and warns about the products", async () => {
  const pkg = mkdtempSync(join(tmpdir(), "ia_dev-pkg-"));
  try {
    const source = join(import.meta.dirname, "..");
    for (const entry of ["agentes", "perfiles", "global", "standards", "skills", "commands", "package.json"]) {
      cpSync(join(source, entry), join(pkg, entry), { recursive: true });
    }
    const { code, out } = await run(["setup", "--agente", "claude-code", "--perfil", "personal", "--yes"], { root: pkg });
    assert.equal(code, 0);
    assert.match(out, /The products \(sales model\) are not in this package; install them from a clone: git clone .* node dist\/cli\.js setup/);
    assert.ok(existsSync(join(home, ".claude", "CLAUDE.md")));
    assert.ok(existsSync(join(home, ".claude", "standards")));
    assert.ok(!existsSync(join(home, ".claude", "products")));
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

test("doctor flags outdated files of every installed agent, not only of the last one", async () => {
  // A copy of the package that the test can change after installing.
  const pkg = mkdtempSync(join(tmpdir(), "ia_dev-pkg-"));
  try {
    const source = join(import.meta.dirname, "..");
    for (const entry of ["agentes", "perfiles", "global", "standards", "products", "skills", "commands", "package.json"]) {
      if (existsSync(join(source, entry))) cpSync(join(source, entry), join(pkg, entry), { recursive: true });
    }
    for (const agent of ["claude-code", "codex"]) {
      assert.equal((await run(["setup", "--agente", agent, "--perfil", "personal", "--yes"], { root: pkg })).code, 0);
    }
    assert.equal((await run(["doctor"], { root: pkg })).code, 0);
    writeFileSync(join(pkg, "global", "METODO.md"), `${readFileSync(join(pkg, "global", "METODO.md"), "utf8")}\nNew rule.\n`);
    const skill = join(pkg, "skills", "revisar-cambio", "SKILL.md");
    writeFileSync(skill, `${readFileSync(skill, "utf8")}\nNew line.\n`);
    const { code, out } = await run(["doctor"], { root: pkg });
    assert.equal(code, 1);
    assert.match(out, /outdated\s+~\/\.claude\/CLAUDE\.md/);
    assert.match(out, /outdated\s+~\/\.codex\/AGENTS\.md/);
    assert.match(out, /outdated\s+~\/\.claude\/skills\/revisar-cambio\/SKILL\.md/);
    assert.match(out, /outdated\s+~\/\.agents\/skills\/revisar-cambio\/SKILL\.md/);
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

test("doctor reports files the package added or dropped as new and removed, and exits 1", async () => {
  const pkg = mkdtempSync(join(tmpdir(), "ia_dev-pkg-"));
  try {
    const source = join(import.meta.dirname, "..");
    for (const entry of ["agentes", "perfiles", "global", "standards", "products", "skills", "commands", "package.json"]) {
      if (existsSync(join(source, entry))) cpSync(join(source, entry), join(pkg, entry), { recursive: true });
    }
    assert.equal((await run(["setup", "--agente", "codex", "--perfil", "personal", "--yes"], { root: pkg })).code, 0);
    assert.equal((await run(["doctor"], { root: pkg })).code, 0);
    writeFileSync(join(pkg, "standards", "nuevo.md"), "# New\n");
    rmSync(join(pkg, "standards", "api.md"));
    const before = tree(home);
    const { code, out } = await run(["doctor"], { root: pkg });
    assert.equal(code, 1);
    assert.match(out, /new\s+~\/\.ia_dev\/standards\/nuevo\.md|new\s+\S*standards\/nuevo\.md/);
    assert.match(out, /removed\s+\S*standards\/api\.md/);
    assert.equal(out.match(/nuevo\.md/g)?.length, 1, out);
    assert.match(out, /pauta-dev setup --dry-run/);
    assert.deepEqual(tree(home), before);
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

for (const deleted of [false, true]) {
  test(`doctor reports a file the package dropped once as removed, ${deleted ? "deleted by the user" : "intact"}, without advising to restore it`, async () => {
    const pkg = packageCopy();
    try {
      assert.equal((await run(["setup", "--agente", "codex", "--perfil", "personal", "--yes"], { root: pkg })).code, 0);
      rmSync(join(pkg, "standards", "api.md"));
      if (deleted) rmSync(findFile(home, "api.md"));
      const { code, out } = await run(["doctor"], { root: pkg });
      assert.equal(code, 1, out);
      assert.equal(out.match(/api\.md/g)?.length, 1, out);
      assert.match(out, /removed\s+\S*standards\/api\.md/);
      assert.doesNotMatch(out, /missing/, out);
      assert.doesNotMatch(out, /restore missing/, out);
    } finally {
      rmSync(pkg, { recursive: true, force: true });
    }
  });
}

function findFile(dir: string, name: string): string {
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (entry.isFile() && entry.name === name) return join(entry.parentPath, entry.name);
  }
  throw new Error(`${name} not found under ${dir}`);
}

function packageCopy(): string {
  const pkg = mkdtempSync(join(tmpdir(), "ia_dev-pkg-"));
  const source = join(import.meta.dirname, "..");
  for (const entry of ["agentes", "perfiles", "global", "standards", "products", "skills", "commands", "package.json"]) {
    if (existsSync(join(source, entry))) cpSync(join(source, entry), join(pkg, entry), { recursive: true });
  }
  return pkg;
}

for (const order of [
  [["codex", "base"], ["claude-code", "personal"]],
  [["claude-code", "personal"], ["codex", "base"]],
]) {
  test(`doctor judges the shared section by the profile it registers (${order.map(([a, p]) => `${a}:${p}`).join(" then ")})`, async () => {
    const pkg = packageCopy();
    try {
      for (const [agent, profile] of order) {
        assert.equal((await run(["setup", "--agente", agent!, "--perfil", profile!, "--yes"], { root: pkg })).code, 0);
      }
      const right = await run(["doctor"], { root: pkg });
      assert.equal(right.code, 0, right.out);
      writeFileSync(join(pkg, "products", "nuevo-prod.md"), "# New\n");
      writeFileSync(join(pkg, "standards", "nuevo-std.md"), "# New\n");
      const { out } = await run(["doctor"], { root: pkg });
      assert.doesNotMatch(out, /^\s+removed\s/m, out);
      const lastProfile = order[1]![1];
      // Products only exist in the personal profile: reported as new only if the shared section registers it.
      assert.equal(/new\s+\S*nuevo-prod\.md/.test(out), lastProfile === "personal", out);
      assert.match(out, /new\s+\S*nuevo-std\.md/, out);
    } finally {
      rmSync(pkg, { recursive: true, force: true });
    }
  });
}

test("doctor still reports outdated, new and removed files of an agent whose destination is a foreign link", async () => {
  const pkg = packageCopy();
  try {
    assert.equal((await run(["setup", "--agente", "codex", "--perfil", "personal", "--yes"], { root: pkg })).code, 0);
    const own = join(home, "mine.md");
    writeFileSync(own, "mine\n");
    const skill = join(home, ".agents", "skills", "analizar-ux", "SKILL.md");
    rmSync(skill);
    symlinkSync(own, skill);
    writeFileSync(join(pkg, "global", "METODO.md"), `${readFileSync(join(pkg, "global", "METODO.md"), "utf8")}\nNew rule.\n`);
    writeFileSync(join(pkg, "standards", "nuevo-std.md"), "# New\n");
    const { code, out } = await run(["doctor"], { root: pkg });
    assert.equal(code, 1);
    assert.match(out, /edited\s+\S*analizar-ux\/SKILL\.md/, out);
    assert.match(out, /outdated\s+~\/\.codex\/AGENTS\.md/, out);
    assert.match(out, /new\s+\S*nuevo-std\.md/, out);
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

test("doctor without a manifest says nothing is installed, exits 1 and creates nothing", async () => {
  const { code, out } = await run(["doctor"]);
  assert.equal(code, 1);
  assert.match(out, /Nothing is installed/);
  assert.equal(existsSync(join(home, ".ia_dev", "manifiesto.json")), false);
  nothingWritten();
});

test("doctor checks each Claude Code folder against its own record, with or without the folder's environment variable", async () => {
  const work = join(home, ".claude-work");
  await run(["setup", "--agente", "claude-code", "--yes"]);
  await run(["setup", "--agente", "claude-code", "--yes"], { env: { CLAUDE_CONFIG_DIR: work } });
  const plain = await run(["doctor"]);
  assert.equal(plain.code, 0, plain.out);
  assert.match(plain.out, /· ~\/\.claude · pauta-dev .* · profile personal/);
  assert.match(plain.out, /· ~\/\.claude-work · pauta-dev .* · profile personal/);
  const withEnv = await run(["doctor"], { env: { CLAUDE_CONFIG_DIR: work } });
  assert.equal(withEnv.code, 0, withEnv.out);
  assert.equal(withEnv.out, plain.out);
});

test("doctor reports a Claude Code folder that no longer exists as gone, exits 1 and writes nothing", async () => {
  const work = join(home, ".claude-work");
  await run(["setup", "--agente", "claude-code", "--yes"]);
  await run(["setup", "--agente", "claude-code", "--yes"], { env: { CLAUDE_CONFIG_DIR: work } });
  const manifestBefore = readFileSync(manifestPath(), "utf8");
  rmSync(work, { recursive: true, force: true });
  const before = tree(home);
  const { code, out } = await run(["doctor"]);
  assert.equal(code, 1, out);
  assert.ok(
    out.includes(`the folder ~/.claude-work no longer exists. To forget this installation, delete the "claude-code@${work}" entry from ~/.ia_dev/manifiesto.json.`),
    out,
  );
  assert.doesNotMatch(out, /missing|edited/, out);
  assert.equal(readFileSync(manifestPath(), "utf8"), manifestBefore);
  assert.deepEqual(tree(home), before);
});

test("doctor checks an old manifest of an installation in .claude-work against that folder", async () => {
  const work = join(home, ".claude-work");
  await run(["setup", "--agente", "claude-code", "--yes"], { env: { CLAUDE_CONFIG_DIR: work } });
  // The keys and fields of a manifest written before folders were recorded: owner ids and no directorio or comun.
  const legacy = readJson<{ secciones: Record<string, Partial<Manifest["secciones"][string]>> }>(manifestPath());
  const secciones: Record<string, Partial<Manifest["secciones"][string]>> = {};
  for (const [key, section] of Object.entries(legacy.secciones)) {
    delete section.directorio;
    delete section.comun;
    secciones[key.split("@")[0]!] = section;
  }
  writeFileSync(manifestPath(), JSON.stringify({ secciones }));
  const { code, out } = await run(["doctor"]);
  assert.equal(code, 0, out);
  assert.match(out, /· ~\/\.claude-work · pauta-dev/);
  assert.doesNotMatch(out, /· ~\/\.claude · pauta-dev/);
});

/** Every file under a folder with its sha256, to compare two states byte by byte. */
function snapshot(dir: string): Record<string, string> {
  const files: Record<string, string> = {};
  const walk = (current: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) walk(path);
      else files[path] = createHash("sha256").update(readFileSync(path)).digest("hex");
    }
  };
  walk(dir);
  return files;
}

const manifestPath = () => join(home, ".ia_dev", "manifiesto.json");
const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

test("a second configuration folder installs beside the first and removes nothing from it", async () => {
  await run(["setup", "--agente", "claude-code", "--yes"]);
  const before = snapshot(join(home, ".claude"));
  const work = join(home, ".claude-work");
  const { code } = await run(["setup", "--agente", "claude-code", "--yes"], { env: { CLAUDE_CONFIG_DIR: work } });
  assert.equal(code, 0);
  assert.deepEqual(snapshot(join(home, ".claude")), before);
  assert.ok(existsSync(join(work, "CLAUDE.md")));
  const sections = Object.keys(readJson<Manifest>(manifestPath()).secciones).sort();
  assert.deepEqual(sections, ["claude-code", `claude-code@${work}`, "comun", `comun@${work}`].sort());
});

test("CLAUDE_CONFIG_DIR with a trailing slash on the default folder keeps the plain manifest keys", async () => {
  await run(["setup", "--agente", "claude-code", "--yes"]);
  const { code } = await run(["setup", "--agente", "claude-code", "--yes"], { env: { CLAUDE_CONFIG_DIR: `${join(home, ".claude")}/` } });
  assert.equal(code, 0);
  const sections = Object.keys(readJson<Manifest>(manifestPath()).secciones).sort();
  assert.deepEqual(sections, ["claude-code", "comun"]);
});

test("a legacy manifest whose claude-code files live in another folder removes nothing from it", async () => {
  const work = join(home, ".claude-work");
  await run(["setup", "--agente", "claude-code", "--yes"], { env: { CLAUDE_CONFIG_DIR: work } });
  const legacy = readJson<{ secciones: Record<string, Partial<Manifest["secciones"][string]>> }>(manifestPath());
  for (const section of Object.values(legacy.secciones)) {
    delete section.directorio;
    delete section.comun;
  }
  writeFileSync(manifestPath(), JSON.stringify(legacy));
  const before = snapshot(work);
  const { code } = await run(["setup", "--agente", "claude-code", "--yes"]);
  assert.equal(code, 0);
  assert.deepEqual(snapshot(work), before);
  assert.ok(existsSync(join(home, ".claude", "CLAUDE.md")));
});

test("a shared skill written by a second CODEX_HOME moves the first installation's record and warns", async () => {
  await run(["setup", "--agente", "codex", "--yes"]);
  const skill = join(home, ".agents", "skills", "revisar-cambio", "SKILL.md");
  const older = "---\nname: revisar-cambio\n---\nVersión anterior.\n";
  writeFileSync(skill, older);
  const manifest = readJson<Manifest>(manifestPath());
  const codex = manifest.secciones.codex;
  if (!codex) throw new Error("the codex section is missing");
  codex.archivos[skill] = createHash("sha256").update(older).digest("hex");
  writeFileSync(manifestPath(), JSON.stringify(manifest));

  const cliente = join(home, ".codex-cliente");
  const { code, out } = await run(["setup", "--agente", "codex", "--yes"], { env: { CODEX_HOME: cliente } });
  assert.equal(code, 0);
  assert.match(out, new RegExp(`These files are also part of the installation in ${home}/\\.codex and will change there too: ${skill}`));
  const expected = createHash("sha256").update(readFileSync(skill)).digest("hex");
  const next = readJson<Manifest>(manifestPath());
  assert.equal(next.secciones[`codex@${cliente}`]?.archivos[skill], expected);
  assert.equal(next.secciones.codex?.archivos[skill], expected);
});

test("doctor writes nothing: the home is identical before and after", async () => {
  await run(["setup", "--agente", "codex", "--yes"]);
  writeFileSync(codexRules(), "my own rules\n");
  rmSync(join(home, ".agents", "skills", "revisar-cambio", "SKILL.md"));
  const before = tree(home);
  await run(["doctor"]);
  assert.deepEqual(tree(home), before);
});

/** A copy of the package that is a git clone, so setup can record where it comes from. */
function clonedPackage(): { pkg: string; commit: (name: string) => void } {
  const pkg = mkdtempSync(join(tmpdir(), "ia_dev-pkg-"));
  const source = join(import.meta.dirname, "..");
  for (const entry of ["agentes", "perfiles", "global", "standards", "skills", "commands", "package.json"]) {
    cpSync(join(source, entry), join(pkg, entry), { recursive: true });
  }
  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd: pkg, encoding: "utf8" }).trim();
  git("init", "-q");
  git("add", "-A");
  git("commit", "-qm", "base");
  return {
    pkg,
    commit: (name) => {
      writeFileSync(join(pkg, name), name);
      git("add", name);
      git("commit", "-qm", name);
    },
  };
}
const manifestOf = () => JSON.parse(readFileSync(join(home, ".ia_dev", "manifiesto.json"), "utf8")) as Manifest;

test("setup from a clone records its commit and folder in every section, and the files do not change", async () => {
  const { pkg } = clonedPackage();
  try {
    assert.equal((await run(["setup", "--agente", "codex", "--yes"], { root: pkg })).code, 0);
    const rulesWithOrigin = readFileSync(codexRules(), "utf8");
    const sections = Object.values(manifestOf().secciones);
    assert.ok(sections.length >= 2);
    for (const section of sections) {
      assert.match(section.origen?.commit ?? "", /^[0-9a-f]{12}$/);
      assert.match(section.origen?.ruta ?? "", /ia_dev-pkg-/);
    }
    rmSync(home, { recursive: true, force: true });
    mkdirSync(home);
    await run(["setup", "--agente", "codex", "--yes"], { root: pkg });
    assert.equal(readFileSync(codexRules(), "utf8"), rulesWithOrigin);
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

test("setup from a package that is not a clone records no origin and does not fail", async () => {
  const pkg = mkdtempSync(join(tmpdir(), "ia_dev-pkg-"));
  try {
    const source = join(import.meta.dirname, "..");
    for (const entry of ["agentes", "perfiles", "global", "standards", "skills", "commands", "package.json"]) {
      cpSync(join(source, entry), join(pkg, entry), { recursive: true });
    }
    assert.equal((await run(["setup", "--agente", "codex", "--yes"], { root: pkg })).code, 0);
    for (const section of Object.values(manifestOf().secciones)) assert.equal(section.origen, undefined);
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

test("a manifest without origin is read, and the next setup from a clone adds it", async () => {
  const { pkg } = clonedPackage();
  try {
    await run(["setup", "--agente", "codex", "--yes"], { root: pkg });
    const manifest = manifestOf();
    for (const section of Object.values(manifest.secciones)) delete section.origen;
    writeFileSync(join(home, ".ia_dev", "manifiesto.json"), JSON.stringify(manifest));
    assert.equal((await run(["doctor"], { root: pkg })).code, 0);
    const { code, out } = await run(["setup", "--agente", "codex", "--yes"], { root: pkg });
    assert.equal(code, 0);
    assert.match(out, /only the record of what is installed is updated/);
    for (const section of Object.values(manifestOf().secciones)) assert.match(section.origen?.commit ?? "", /^[0-9a-f]{12}$/);
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

test("doctor says how many commits the clone is ahead, suggests a dry run and exits 1", async () => {
  const { pkg, commit } = clonedPackage();
  try {
    await run(["setup", "--agente", "codex", "--yes"], { root: pkg });
    assert.equal((await run(["doctor"], { root: pkg })).code, 0);
    commit("one");
    commit("two");
    const { code, out } = await run(["doctor"], { root: pkg });
    assert.equal(code, 1);
    assert.match(out, /the clone is 2 commits ahead of the installed one \([0-9a-f]{12}\)/);
    assert.match(out, /pauta-dev setup --dry-run/);
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

test("doctor says it cannot compare when the recorded commit is not in the clone, and without origin says nothing", async () => {
  const { pkg } = clonedPackage();
  try {
    await run(["setup", "--agente", "codex", "--yes"], { root: pkg });
    const manifest = manifestOf();
    for (const section of Object.values(manifest.secciones)) section.origen = { commit: "0123456789ab", ruta: pkg };
    writeFileSync(join(home, ".ia_dev", "manifiesto.json"), JSON.stringify(manifest));
    const unknown = await run(["doctor"], { root: pkg });
    assert.equal(unknown.code, 0);
    assert.match(unknown.out, /cannot compare/);
    for (const section of Object.values(manifest.secciones)) section.origen = { commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: pkg, encoding: "utf8" }).slice(0, 12), ruta: pkg };
    writeFileSync(join(home, ".ia_dev", "manifiesto.json"), JSON.stringify(manifest));
    assert.match((await run(["doctor"], { root: pkg })).out, /installed from commit [0-9a-f]{12}/);
    for (const section of Object.values(manifest.secciones)) delete section.origen;
    writeFileSync(join(home, ".ia_dev", "manifiesto.json"), JSON.stringify(manifest));
    const none = await run(["doctor"], { root: pkg });
    assert.equal(none.code, 0);
    assert.doesNotMatch(none.out, /clone|commit/);
  } finally {
    rmSync(pkg, { recursive: true, force: true });
  }
});

const claude = ["--agente", "claude-code"];
const hook = () => join(home, ".claude", "skills", "pauta-dev-permisos", "hooks", "guard.mjs");
const install = (profile: string, extra: string[] = []) => run(["setup", "--perfil", profile, "--yes", ...claude, ...extra]);
const installedProfile = () => (JSON.parse(readFileSync(join(home, ".ia_dev", "manifiesto.json"), "utf8")) as Manifest).secciones["claude-code"]?.perfil;

test("Enter and --yes keep the installed profile", async () => {
  await install("base");
  const asked = await run(["setup", ...claude, "--dry-run"], { interactive: true, answers: [""] });
  assert.match(asked.questions[0] ?? "", /\(Enter: base\)/);
  assert.match(asked.out, /plan · profile base/);
  assert.equal((await run(["setup", ...claude, "--yes"])).code, 0);
  assert.equal(installedProfile(), "base");
  assert.ok(!existsSync(hook()));
});

test("an agent with nothing installed gets personal, whatever another folder has", async () => {
  await run(["setup", "--perfil", "base", "--agente", "codex", "--yes"]);
  assert.equal((await run(["setup", ...claude, "--yes"])).code, 0);
  assert.equal(installedProfile(), "personal");
  assert.ok(existsSync(hook()));
});

test("a base folder chosen along with a new one needs a profile to be chosen", async () => {
  await install("base");
  const { code, err } = await run(["setup", ...claude, "--agente", "codex", "--yes"]);
  assert.equal(code, 1);
  assert.match(err, /base, personal\. Name one with --perfil/);
});

test("folders with different profiles need one to be chosen", async () => {
  await install("personal");
  await run(["setup", "--perfil", "base", "--agente", "codex", "--yes"]);
  const both = ["setup", ...claude, "--agente", "codex"];
  const silent = await run([...both, "--yes"]);
  assert.equal(silent.code, 1);
  assert.match(silent.err, /base, personal\. Name one with --perfil/);
  const asked = await run([...both, "--dry-run"], { interactive: true, answers: ["", "1"] });
  assert.match(asked.questions[0] ?? "", /\(no default for these folders: base, personal\)/);
  assert.equal(asked.questions.length, 2);
  assert.match(asked.out, /plan · profile personal/);
});

test("losing the permission hook is warned and confirmed on its own", async () => {
  await install("personal");
  const toBase = ["setup", "--perfil", "base", ...claude];
  const dry = await run([...toBase, "--dry-run"]);
  assert.match(dry.out, /WARNING: with the base profile[^]*~\/\.claude/);

  const refused = await run(toBase, { interactive: true, answers: ["y", "n"] });
  assert.equal(refused.code, 0);
  assert.equal(refused.questions[1], "Remove the permissions? [y/N] ");
  assert.ok(existsSync(hook()));
  assert.equal(installedProfile(), "personal");

  const accepted = await run(toBase, { interactive: true, answers: ["y", "y"] });
  assert.equal(accepted.code, 0);
  assert.ok(!existsSync(hook()));
});

test("--yes with a named profile removes the hook and leaves the warning", async () => {
  await install("personal");
  const { code, out } = await install("base");
  assert.equal(code, 0);
  assert.match(out, /WARNING/);
  assert.ok(!existsSync(hook()));
});

test("--yes without --perfil does not remove the hook when a new package drops it from the profile", async () => {
  await install("personal");
  const root = packageCopy();
  const file = join(root, "perfiles", "personal.json");
  writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), permisos: false }));
  const { code, err } = await run(["setup", ...claude, "--yes"], { root });
  rmSync(root, { recursive: true, force: true });
  assert.equal(code, 1);
  assert.match(err, /name the profile with --perfil/);
  assert.ok(existsSync(hook()));
});

test("dropping one file of the hook is not warned", async () => {
  await install("personal");
  const root = packageCopy();
  rmSync(join(root, "agentes", "claude-code", "permisos", "hooks", "drift.mjs"));
  const { code, out } = await run(["setup", ...claude, "--yes"], { root });
  rmSync(root, { recursive: true, force: true });
  assert.equal(code, 0);
  assert.doesNotMatch(out, /WARNING/);
});

test("doctor says which folder has no permission hook, without failing", async () => {
  await install("base");
  const base = await run(["doctor"]);
  assert.equal(base.code, 0);
  assert.match(base.out, /the base profile installs no permissions here/);
  await install("personal");
  assert.doesNotMatch((await run(["doctor"])).out, /installs no permissions/);
});

test("an installed profile the package no longer has is not replaced on its own", async () => {
  await install("personal");
  const manifest = join(home, ".ia_dev", "manifiesto.json");
  writeFileSync(manifest, readFileSync(manifest, "utf8").replaceAll('"personal"', '"equipo"'));
  const { code, err } = await run(["setup", ...claude, "--yes"]);
  assert.equal(code, 1);
  assert.match(err, /equipo\. Name one with --perfil/);
});
