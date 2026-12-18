import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { medir, type MedirDeps } from "./medir.ts";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "ia_dev-medir-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const fakeDeps = (overrides: Partial<MedirDeps> = {}): MedirDeps => ({
  readReviews: () => ({ reviews: [{ change: "rq-1", independent: "sí", findings: [{ change: "rq-1", severity: "Media", decision: "Corregido" }] }], skipped: [] }),
  readPullRequests: () => ({ ok: true, value: [] }),
  readIssues: () => ({ ok: true, value: [] }),
  ...overrides,
});

async function run(argv: string[], deps?: MedirDeps) {
  const out: string[] = [];
  const err: string[] = [];
  const code = await medir(argv, { out: (t) => out.push(t), err: (t) => err.push(t) }, deps);
  return { code, out: out.join("\n"), err: err.join("\n") };
}

test("a missing path exits with 1", async () => {
  const result = await run([join(dir, "nope")], fakeDeps());
  assert.equal(result.code, 1);
  assert.match(result.err, /no existe/);
});

test("prints the table with fake deps", async () => {
  const result = await run([dir], fakeDeps());
  assert.equal(result.code, 0);
  assert.match(result.out, /\| Medida \| Valor \| n \|/);
  assert.ok(!result.out.includes("## Avisos"));
});

test("a failing GitHub read adds a warning and keeps going", async () => {
  const result = await run([dir], fakeDeps({ readPullRequests: () => ({ ok: false, reason: "gh pr list failed: sin red\nmás detalle" }) }));
  assert.equal(result.code, 0);
  assert.match(result.out, /- Faltan las medidas de GitHub: gh pr list failed: sin red\n/);
  assert.ok(!result.out.includes("más detalle"));
});

test("an unreadable review.md is reported as a warning and the rest is measured", async () => {
  const result = await run([dir], fakeDeps({ readReviews: () => ({ reviews: [], skipped: ["/p/review.md: formato ilegible"] }) }));
  assert.equal(result.code, 0);
  assert.match(result.out, /Se omitió un review\.md ilegible: \/p\/review\.md: formato ilegible/);
});

test("the real readers do not create or modify files either", async () => {
  const archive = join(dir, "openspec", "changes", "archive", "2026-10-31-rq-001-x");
  mkdirSync(archive, { recursive: true });
  writeFileSync(join(archive, "review.md"), "## 1. Revisión de código\n- **Independiente:** sí\n");
  const list = () => readdirSync(dir, { recursive: true, withFileTypes: false }).sort();
  const before = list();
  const result = await run([dir]);
  assert.equal(result.code, 0);
  assert.deepEqual(list(), before);
});

test("warns when gh returned as many items as the limit", async () => {
  const many = Array.from({ length: 500 }, (_, i) => ({ number: i, createdAt: "2026-01-01T00:00:00Z" }));
  const result = await run([dir], fakeDeps({ readIssues: () => ({ ok: true, value: many }) }));
  assert.match(result.out, /Se leyeron 500 issues/);
});

test("does not create or modify files", async () => {
  const archive = join(dir, "openspec", "changes", "archive", "x");
  mkdirSync(archive, { recursive: true });
  writeFileSync(join(archive, "review.md"), "# Revisión\n");
  const list = () => readdirSync(dir, { recursive: true, withFileTypes: false }).sort();
  const before = list();
  const failing = { ok: false as const, reason: "sin gh" };
  const result = await run([dir], fakeDeps({ readReviews: () => ({ reviews: [], skipped: [] }), readPullRequests: () => failing, readIssues: () => failing }));
  assert.equal(result.code, 0);
  assert.deepEqual(list(), before);
});

test("warns when the reviews came from the folder on disk and not from origin/main", async () => {
  const result = await run([dir], fakeDeps({ readReviews: () => ({ reviews: [], skipped: [], fromDisk: true }) }));
  assert.match(result.out, /No se pudo leer `origin\/main`.*carpeta en disco/);
});
