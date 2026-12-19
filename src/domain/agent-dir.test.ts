import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isAbsolute, resolve } from "node:path";
import { adapterPath, displayPath, resolveAgentDir } from "./agent-dir.ts";
import type { AgentAdapter } from "./types.ts";

const HOME = "/home/ana";

function adapter(directorio: AgentAdapter["directorio"]): AgentAdapter {
  return {
    id: "x",
    nombre: "X",
    directorio,
    reglas: { modo: "archivo", destino: "{dir}/AGENTS.md" },
    skills: "{dir}/skills",
    comandos: null,
    permisos: null,
    subagentes: null,
  };
}

const codex = adapter({ defecto: "~/.codex", variable: "CODEX_HOME" });

test("uses the default directory when the variable is not set", () => {
  assert.deepEqual(resolveAgentDir(codex, {}, HOME), { adapter: codex, dir: "/home/ana/.codex", reason: "default" });
});

test("uses the directory named by the agent's variable", () => {
  const resolved = resolveAgentDir(codex, { CODEX_HOME: "~/.codex-cliente" }, HOME);
  assert.equal(resolved.dir, "/home/ana/.codex-cliente");
  assert.equal(resolved.reason, "from CODEX_HOME");
});

test("treats an empty or blank variable as not set", () => {
  const claude = adapter({ defecto: "~/.claude", variable: "CLAUDE_CONFIG_DIR" });
  assert.equal(resolveAgentDir(claude, { CLAUDE_CONFIG_DIR: "" }, HOME).dir, "/home/ana/.claude");
  assert.equal(resolveAgentDir(claude, { CLAUDE_CONFIG_DIR: "  " }, HOME).reason, "default");
});

test("adds the subfolder when the variable names a home root", () => {
  const gemini = adapter({ defecto: "~/.gemini", variable: "GEMINI_CLI_HOME", subcarpeta: ".gemini" });
  assert.equal(resolveAgentDir(gemini, { GEMINI_CLI_HOME: "/srv/job1" }, HOME).dir, "/srv/job1/.gemini");
  assert.equal(resolveAgentDir(gemini, {}, HOME).dir, "/home/ana/.gemini");
});

test("a trailing slash in the variable gives the same folder as without it", () => {
  const claude = adapter({ defecto: "~/.claude", variable: "CLAUDE_CONFIG_DIR" });
  assert.equal(resolveAgentDir(claude, { CLAUDE_CONFIG_DIR: "~/.claude/" }, HOME).dir, "/home/ana/.claude");
  assert.equal(resolveAgentDir(claude, { CLAUDE_CONFIG_DIR: "/home/ana/.claude/" }, HOME).dir, "/home/ana/.claude");
});

test("'..' segments in the variable are resolved", () => {
  const claude = adapter({ defecto: "~/.claude", variable: "CLAUDE_CONFIG_DIR" });
  assert.equal(resolveAgentDir(claude, { CLAUDE_CONFIG_DIR: "~/x/../.claude" }, HOME).dir, "/home/ana/.claude");
});

test("a relative variable becomes an absolute folder", () => {
  const claude = adapter({ defecto: "~/.claude", variable: "CLAUDE_CONFIG_DIR" });
  const resolved = resolveAgentDir(claude, { CLAUDE_CONFIG_DIR: "mis/cfg/" }, HOME);
  assert.equal(resolved.dir, resolve("mis/cfg"));
  assert.ok(isAbsolute(resolved.dir));
  assert.equal(resolved.reason, "from CLAUDE_CONFIG_DIR");
});

test("the subfolder is added to a normalized home root", () => {
  const gemini = adapter({ defecto: "~/.gemini", variable: "GEMINI_CLI_HOME", subcarpeta: ".gemini" });
  assert.equal(resolveAgentDir(gemini, { GEMINI_CLI_HOME: "/srv/job1/" }, HOME).dir, "/srv/job1/.gemini");
  assert.equal(resolveAgentDir(gemini, { GEMINI_CLI_HOME: "/srv/job1/../job2/" }, HOME).dir, "/srv/job2/.gemini");
});

test("an agent without a variable always uses its default", () => {
  const cursor = adapter({ defecto: "~/.cursor", variable: null });
  assert.deepEqual(resolveAgentDir(cursor, { CURSOR_HOME: "/tmp/x" }, HOME).dir, "/home/ana/.cursor");
});

test("adapter paths replace {dir} and ~", () => {
  const resolved = resolveAgentDir(codex, {}, HOME);
  assert.equal(adapterPath("{dir}/AGENTS.md", resolved, HOME), "/home/ana/.codex/AGENTS.md");
  assert.equal(adapterPath("~/.agents/skills", resolved, HOME), "/home/ana/.agents/skills");
});

test("display paths use ~ for the home directory only", () => {
  assert.equal(displayPath("/home/ana/.codex/AGENTS.md", HOME), "~/.codex/AGENTS.md");
  assert.equal(displayPath("/home/anabel/x", HOME), "/home/anabel/x");
});
