import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

// RQ-061: the sessions script of /auditar-normas reads every known Claude Code config folder, once per entry.
const script = fileURLToPath(new URL("../skills/auditar-normas/sesiones.py", import.meta.url));
const temporary: string[] = [];
after(() => temporary.forEach((folder) => rmSync(folder, { recursive: true, force: true })));

function fixture() {
  const home = realpathSync(mkdtempSync(join(tmpdir(), "sesiones-")));
  temporary.push(home);
  const project = join(home, "repo");
  mkdirSync(project);
  return { home, project };
}

const check = (uuid: string) => ({
  uuid,
  type: "assistant",
  gitBranch: "feat/x",
  timestamp: "2026-01-02T03:04:05Z",
  message: { content: [{ type: "tool_use", name: "Bash", input: { command: "npm run check" } }] },
});

function transcript(folder: string, project: string, session: string, entries: object[]) {
  const dir = join(folder, "projects", project.replace(/[^A-Za-z0-9]/g, "-"));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${session}.jsonl`), ["not json", "[1]", ...entries.map((entry) => JSON.stringify(entry))].join("\n"));
}

function manifest(home: string, content: string) {
  mkdirSync(join(home, ".ia_dev"), { recursive: true });
  writeFileSync(join(home, ".ia_dev", "manifiesto.json"), content);
}

function run(home: string, project: string, configDir?: string, ...args: string[]) {
  const env = { PATH: process.env.PATH ?? "", HOME: home, ...(configDir ? { CLAUDE_CONFIG_DIR: configDir } : {}) };
  const result = spawnSync("python3", [script, project, ...args], { env, encoding: "utf8" });
  const [header = "", ...rows] = result.stdout.trim().split("\n");
  const row = rows[0]?.split("\t") ?? [];
  return { ...result, checks: Number(row[header.split("\t").indexOf("check")]) };
}

test("sesiones.py reads the default, CLAUDE_CONFIG_DIR and recorded folders, and counts a copy once", () => {
  const { home, project } = fixture();
  const current = join(home, "current");
  const recorded = join(home, "recorded");
  const other = join(home, "codex");
  transcript(join(home, ".claude"), project, "a", [check("1")]);
  transcript(current, project, "a", [check("1"), check("2")]);
  transcript(recorded, project, "b", [check("3")]);
  transcript(other, project, "c", [check("4")]);
  manifest(home, JSON.stringify({ secciones: { [`claude-code@${recorded}`]: { directorio: recorded }, codex: { directorio: other } } }));

  const result = run(home, project, current);

  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.checks, 3);
  for (const folder of [join(home, ".claude"), current, recorded]) assert.ok(result.stderr.includes(folder), folder);
  assert.ok(!result.stderr.includes(other), "another agent's folder is not read");
});

test("sesiones.py falls back to the default folders without a readable manifest", () => {
  const { home, project } = fixture();
  transcript(join(home, ".claude"), project, "a", [check("1")]);
  for (const content of ["not json", "[]", '{"secciones":[]}', '{"secciones":{"claude-code":null}}']) {
    manifest(home, content);
    const result = run(home, project);
    assert.equal(result.status, 0, `${content}: ${result.stderr}`);
    assert.equal(result.checks, 1, content);
  }
});

test("sesiones.py gives the timeline of one branch, marking what reached the owner", () => {
  const { home, project } = fixture();
  const said = (uuid: string, text: string, gitBranch: string, isSidechain: boolean) => ({
    uuid,
    type: "assistant",
    gitBranch,
    isSidechain,
    timestamp: `2026-01-02T03:04:0${uuid}Z`,
    message: { content: [{ type: "text", text }] },
  });
  transcript(join(home, ".claude"), project, "a", [
    said("1", "review done", "feat/x", false),
    said("2", "review inside", "feat/x", true),
    said("3", "review elsewhere", "feat/y", false),
    { uuid: "4", type: "user", gitBranch: "feat/x", timestamp: "2026-01-02T03:04:04Z", message: { content: "<command-name>/revisar-cambio</command-name>" } },
    { ...check("5"), timestamp: "2026-01-02T03:04:05Z", message: { content: [{ type: "tool_use", name: "Bash", input: { command: "gh pr create --fill" } }] } },
  ]);

  const result = run(home, project, undefined, "feat/x");

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.trim().split("\n"), [
    "2026-01-02T03:04:01\ta Diego\treview done",
    "2026-01-02T03:04:02\tsubagente\treview inside",
    "2026-01-02T03:04:04\therramienta\t/revisar-cambio (Diego)",
    "2026-01-02T03:04:05\therramienta\tgh pr create",
  ]);
});

test("sesiones.py says where it looked when there is nothing to read", () => {
  const { home, project } = fixture();
  const result = run(home, project);
  assert.equal(result.status, 1);
  assert.ok(result.stderr.includes(join(home, ".claude", "projects")));
});
