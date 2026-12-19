import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildDesiredFiles, PRODUCTS_MISSING, SHARED_OWNER, sha256 } from "./desired.ts";
import { resolveAgentDir } from "./agent-dir.ts";
import { ADAPTERS, agents, BASE, CONTENT, HOME, PERSONAL, text } from "./fixtures.test-helpers.ts";

const SHARED_ROOT = `${HOME}/.claude`;

function build(ids: string[], profile = PERSONAL, env: Record<string, string> = {}, sharedRoot = SHARED_ROOT) {
  return buildDesiredFiles({ agents: agents(ids, env), profile, content: CONTENT, home: HOME, sharedRoot });
}

function byDest(ids: string[], profile = PERSONAL) {
  return new Map(build(ids, profile).files.map((file) => [file.dest, file]));
}

test("personal on Claude Code installs rules, skills with their files, commands, standards and products", () => {
  const files = byDest(["claude-code"]);
  assert.deepEqual([...files.keys()].sort(), [
    "/home/ana/.claude/CLAUDE.md",
    "/home/ana/.claude/commands/document-feature.md",
    "/home/ana/.claude/products/saas.md",
    "/home/ana/.claude/skills/auditar-normas/SKILL.md",
    "/home/ana/.claude/skills/auditar-normas/sesiones.py",
    "/home/ana/.claude/skills/revisar-cambio/SKILL.md",
    "/home/ana/.claude/standards/ui.md",
  ]);
  assert.deepEqual(files.get("/home/ana/.claude/standards/ui.md")?.owners, [SHARED_OWNER]);
  assert.deepEqual(files.get("/home/ana/.claude/CLAUDE.md")?.owners, ["claude-code"]);
});

test("base installs no rules, products, commands or permissions", () => {
  const dests = [...byDest(["claude-code", "opencode"], BASE).keys()];
  assert.ok(dests.includes("/home/ana/.claude/standards/ui.md"));
  assert.ok(dests.includes("/home/ana/.config/opencode/skills/revisar-cambio/SKILL.md"));
  for (const excluded of ["CLAUDE.md", "AGENTS.md", "products/", "commands/", "opencode.jsonc", "auditar-normas"]) {
    assert.ok(!dests.some((dest) => dest.includes(excluded)), `${excluded} should not be installed by base`);
  }
});

test("standards and products are installed once, even with several agents", () => {
  const files = build(["claude-code", "opencode", "codex"]).files;
  assert.equal(files.filter((file) => file.dest.endsWith("/standards/ui.md")).length, 1);
});

test("opencode gets its permissions file; agents without one do not", () => {
  const files = byDest(["opencode", "codex"]);
  assert.equal(text(files.get("/home/ana/.config/opencode/opencode.jsonc")?.content), "{}\n");
  assert.ok(![...files.keys()].some((dest) => dest.startsWith("/home/ana/.codex/") && dest.endsWith(".jsonc")));
});

test("only Claude Code gets the commands", () => {
  const dests = [...byDest(["claude-code", "codex"]).keys()];
  assert.deepEqual(dests.filter((dest) => dest.includes("document-feature")), ["/home/ana/.claude/commands/document-feature.md"]);
});

test("a shared skills folder is installed once with both agents as owners", () => {
  const files = byDest(["codex", "otro-agents"]);
  const skill = files.get("/home/ana/.agents/skills/revisar-cambio/SKILL.md");
  assert.deepEqual(skill?.owners, ["codex", "otro-agents"]);
  assert.equal(build(["codex", "otro-agents"]).files.filter((file) => file.dest === skill?.dest).length, 1);
});

test("Windsurf gets the full rules in ia_dev/AGENTS.md and only a pointer in global_rules.md", () => {
  const files = byDest(["windsurf"]);
  assert.equal(text(files.get("/home/ana/.codeium/windsurf/ia_dev/AGENTS.md")?.content), text(CONTENT.get("global/CLAUDE.md")));
  assert.equal(
    text(files.get("/home/ana/.codeium/windsurf/memories/global_rules.md")?.content),
    "Antes de cada tarea, lee y sigue las reglas globales de /home/ana/.codeium/windsurf/ia_dev/AGENTS.md.\n",
  );
});

test("Cursor gets the full rules and a manual step with the pointer", () => {
  const install = build(["cursor"]);
  assert.ok(install.files.some((file) => file.dest === "/home/ana/.cursor/ia_dev/AGENTS.md"));
  assert.deepEqual(install.manualSteps, [
    'Cursor: paste in Customize → Rules: "Antes de cada tarea, lee y sigue las reglas globales de /home/ana/.cursor/ia_dev/AGENTS.md."',
  ]);
});

test("with an alternate Claude Code directory, Markdown points at it and other files stay byte for byte", () => {
  const env = { CLAUDE_CONFIG_DIR: "/home/ana/.claude-cliente" };
  const files = new Map(build(["claude-code"], PERSONAL, env, "/home/ana/.claude-cliente").files.map((file) => [file.dest, file]));
  assert.equal(text(files.get("/home/ana/.claude-cliente/CLAUDE.md")?.content), "Reglas. Lee `~/.claude-cliente/standards/ui.md`.\n");
  assert.ok(files.has("/home/ana/.claude-cliente/standards/ui.md"));
  assert.equal(text(files.get("/home/ana/.claude-cliente/skills/auditar-normas/sesiones.py")?.content), "print('~/.claude/standards/')\n");
  assert.ok(![...files.keys()].some((dest) => dest.startsWith("/home/ana/.claude/")));
});

test("each file carries the SHA-256 of what will be written", () => {
  for (const file of build(["claude-code"]).files) assert.equal(file.sha, sha256(file.content));
});

test("reports the paths that agents warn about", () => {
  assert.deepEqual(build(["codex"]).notices, [
    { path: "/home/ana/.codex/AGENTS.override.md", message: "Codex: AGENTS.override.md tapa a AGENTS.md." },
  ]);
});

test("personal installs the rest and warns when the package ships no products", () => {
  const content = new Map([...CONTENT].filter(([path]) => !path.startsWith("products/")));
  const desired = buildDesiredFiles({ agents: agents(["claude-code"]), profile: PERSONAL, content, home: HOME, sharedRoot: SHARED_ROOT });
  const dests = desired.files.map((file) => file.dest);
  assert.ok(dests.includes("/home/ana/.claude/standards/ui.md"));
  assert.ok(dests.includes("/home/ana/.claude/CLAUDE.md"));
  assert.ok(!dests.some((dest) => dest.includes("products/")));
  assert.deepEqual(desired.manualSteps, [PRODUCTS_MISSING]);
  assert.deepEqual(build(["claude-code"]).manualSteps, []);
});

test("nothing is installed when no agent is selected", () => {
  assert.deepEqual(build([]).files, []);
});

test("fails when a profile names a skill that is not in the package", () => {
  assert.throws(() => build(["codex"], { ...BASE, skills: ["no-existe"] }), /skills\/no-existe\/ is not in the package/);
});

test("fails when two different files would land on the same destination", () => {
  const clashing = { ...ADAPTERS.opencode!, permisos: { origen: "opencode.jsonc", destino: "{dir}/AGENTS.md" } };
  const input = {
    agents: [resolveAgentDir(clashing, {}, HOME)],
    profile: PERSONAL,
    content: CONTENT,
    home: HOME,
    sharedRoot: SHARED_ROOT,
  };
  assert.throws(() => buildDesiredFiles(input), /two different files would be installed at \/home\/ana\/.config\/opencode\/AGENTS.md/);
});

test("a rules list of two files is installed as their concatenation, in order, with one blank line between", () => {
  const profile = { ...PERSONAL, reglas: ["global/METODO.md", "global/CLAUDE.md"] };
  const rules = byDest(["claude-code"], profile).get("/home/ana/.claude/CLAUDE.md");
  assert.equal(text(rules?.content), "Metodo\n\nReglas. Lee `~/.claude/standards/ui.md`.\n");
});

test("a rules list of one file is installed identical to that file", () => {
  assert.equal(text(byDest(["claude-code"]).get("/home/ana/.claude/CLAUDE.md")?.content), text(CONTENT.get("global/CLAUDE.md")));
});

test("a null rules list installs no rules file", () => {
  assert.ok(!byDest(["claude-code"], BASE).has("/home/ana/.claude/CLAUDE.md"));
});

test("a permissions source ending in / is installed as a folder, only with permissions in the profile", () => {
  const claude = { ...ADAPTERS["claude-code"]!, permisos: { origen: "permisos/", destino: "{dir}/skills/pauta-dev-permisos" } };
  const content = new Map([...CONTENT, ["agentes/claude-code/permisos/hooks/guard.mjs", new TextEncoder().encode("// hook\n")]]);
  const dests = (profile: typeof PERSONAL) =>
    buildDesiredFiles({ agents: [resolveAgentDir(claude, {}, HOME)], profile, content, home: HOME, sharedRoot: SHARED_ROOT }).files.map(
      (file) => file.dest,
    );
  assert.ok(dests(PERSONAL).includes("/home/ana/.claude/skills/pauta-dev-permisos/hooks/guard.mjs"));
  assert.ok(!dests(BASE).some((dest) => dest.includes("pauta-dev-permisos")));
});
