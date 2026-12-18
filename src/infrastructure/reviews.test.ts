import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parseReviewMarkdown, readMergedReviews, readReviews } from "./reviews.ts";

// Shaped after the real review.md of RQ-005 (4 columns, one section).
const RQ005 = `# Revisiones de RQ-005

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente (modelo \`claude-opus-5-5\`), 2026-10-31, sobre \`main...b612253\`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo).
- **Resultado:** 4 hallazgos (0 altos, 1 medio, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (Diego) |
|---|---|---|---|
| C1 · \`openspec/specs/change-review/spec.md:75-90\` sigue con «Modo orquestador opcional» | Media | espera a Diego | Corregido, por decisión de Diego: Opción A |
| C2 · \`global/CLAUDE.md:29\`: «\`/clear\` o \`/compact\` entre las tareas» | Baja | espera a Diego | Corregido, por decisión de Diego: De acuerdo |
| C3 · \`src/content.test.ts:90-99\` no tiene anclas | Baja | delegable | Corregido (delegado): anclas nuevas |
| C4 · \`global/CLAUDE.md:29\` mantiene \`opusplan\` | Info | espera a Diego | Se deja como está: razón |

- **Descartados:**
  - algo | con barra que no es tabla
`;

// Shaped after RQ-001: no "Independiente" line, 3 columns, and a security section.
const RQ001 = `# Revisiones de RQ-001

## 1. Revisión de código

- **Quién:** Claude Code con \`/revisar-cambio\`. Es el **mismo agente y la misma sesión**.

| Hallazgo | Severidad | Decisión (Diego) |
|---|---|---|
| C1 · \`src/cli.ts:111\` (\`if (values["dry-run"] \\| !hasChanges(...)) return 0\`) | Media | Corregido: solo cuenta una carpeta superior |
| C2 · \`a | b\` dentro de código y sin escapar | Baja | Pendiente |

## 2. Revisión de seguridad

- **Quién:** Claude Code con \`/revisar-cambio\`.

| Hallazgo | Severidad | Decisión (Diego) |
|---|---|---|
| S1 · \`README.md\`: token en texto plano | Baja | Corregido: se usa el prompt de npm |
`;

// Shaped after RQ-003/RQ-004: several findings, and a section with no findings.
const RQ003 = `# Revisiones de RQ-003

## 1. Revisión de código

- **Independiente:** Parcial (la misma sesión con otro modelo).

| Hallazgo | Severidad | Clasificación | Decisión (Diego) |
|---|---|---|---|
| C1 · texto | Critica | espera a Diego | Corregido: ok |
| C2 · texto | ALTA | espera a Diego | Pendiente |

## 2. Revisión de seguridad

- **Independiente:** no (misma sesión que implementó).
- **Resultado:** sin hallazgos.

- **Descartados:**
  - nada
`;

test("parses a 4-column review with pipes inside code and trailing lists", () => {
  const [review, ...rest] = parseReviewMarkdown(RQ005, "rq-005");
  assert.equal(rest.length, 0);
  assert.equal(review?.change, "rq-005");
  assert.equal(review?.independent, "sí");
  assert.deepEqual(review?.findings.map((f) => f.severity), ["Media", "Baja", "Baja", "Info"]);
  assert.equal(review?.findings[0]?.decision, "Corregido, por decisión de Diego: Opción A");
  assert.equal(review?.findings[2]?.change, "rq-005");
  assert.equal(review?.findings[3]?.decision, "Se deja como está: razón");
});

test("parses old reviews: 3 columns, pipes in the first cell, no Independiente line, two sections", () => {
  const reviews = parseReviewMarkdown(RQ001, "rq-001");
  assert.equal(reviews.length, 2);
  assert.deepEqual(reviews.map((r) => r.independent), ["no", "no"]);
  assert.deepEqual(reviews[0]?.findings.map((f) => [f.severity, f.decision]), [
    ["Media", "Corregido: solo cuenta una carpeta superior"],
    ["Baja", "Pendiente"],
  ]);
  assert.equal(reviews[1]?.findings.length, 1);
});

test("tolerates capitalization and missing accents; a section without a table has no findings", () => {
  const [code, security] = parseReviewMarkdown(RQ003, "rq-003");
  assert.equal(code?.independent, "parcial");
  assert.deepEqual(code?.findings.map((f) => f.severity), ["Crítica", "Alta"]);
  assert.equal(security?.independent, "no");
  assert.deepEqual(security?.findings, []);
});

test("a second table in the same section repeats the header, which is not a finding", () => {
  const table = (id: string) => `| Hallazgo | Severidad | Clasificación | Decisión (Diego) |\n|---|---|---|---|\n| ${id} · texto | Baja | delegable | Corregido |\n`;
  const [review] = parseReviewMarkdown(`## 1. Revisión de código y de seguridad\n\n${table("C1")}\n### Seguridad\n\n${table("S1")}`, "x");
  assert.deepEqual(review?.findings.map((f) => f.severity), ["Baja", "Baja"]);
  const old = "| Hallazgo | Severidad | Decisión |\n|---|---|---|\n| S2 · texto | Media | Pendiente |\n";
  const [mixed] = parseReviewMarkdown(`## 1. Revisión\n\n${table("C1")}\n${old}`, "x");
  assert.deepEqual(mixed?.findings.map((f) => f.severity), ["Baja", "Media"]);
});

test("returns no reviews for a markdown without review sections", () => {
  assert.deepEqual(parseReviewMarkdown("# Nada\n\ntexto\n", "x"), []);
});

test("fails loudly, naming the change, on an unknown severity or Independiente value", () => {
  const badSeverity = RQ003.replace("| Critica |", "| Grave |");
  assert.throws(() => parseReviewMarkdown(badSeverity, "rq-003"), /rq-003.*severity "Grave"/);
  const badIndependent = RQ003.replace("Parcial (la misma", "Quizás (la misma");
  assert.throws(() => parseReviewMarkdown(badIndependent, "rq-003"), /rq-003.*1\. Revisión de código.*Independiente/);
});

test("readReviews reads open and archived changes, dropping the date prefix and ignoring `archive`", () => {
  const dir = mkdtempSync(join(tmpdir(), "ia_dev-reviews-"));
  try {
    const write = (folder: string, text: string) => {
      mkdirSync(join(dir, "openspec", "changes", folder), { recursive: true });
      writeFileSync(join(dir, "openspec", "changes", folder, "review.md"), text);
    };
    write("rq-005-abierto", RQ005);
    write("archive/2026-10-25-rq-003-viejo", RQ003);
    mkdirSync(join(dir, "openspec", "changes", "rq-009-sin-review"));
    writeFileSync(join(dir, "openspec", "changes", "archive", "review.md"), "## 1. Revisión de código\n");
    const { reviews } = readReviews(dir);
    assert.deepEqual(reviews.map((r) => r.change).sort(), ["rq-003-viejo", "rq-003-viejo", "rq-005-abierto"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("readReviews returns [] when the project has no openspec/changes", () => {
  const dir = mkdtempSync(join(tmpdir(), "ia_dev-reviews-"));
  try {
    assert.deepEqual(readReviews(dir), { reviews: [], skipped: [] });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("readReviews reads this repository's real review.md files without throwing", () => {
  const { reviews, skipped } = readReviews(process.cwd());
  assert.ok(reviews.length >= 1);
  assert.deepEqual(skipped, []);
});

test("an escaped pipe inside the decision cell stays in the decision", () => {
  const markdown = [
    "## 1. Revisión de código",
    "- **Independiente:** sí",
    "| Hallazgo | Severidad | Clasificación | Decisión (Diego) |",
    "|---|---|---|---|",
    "| C1 · primero | Media | delegable | Corregido: usa `a \\| b` |",
  ].join("\n");
  const [review] = parseReviewMarkdown(markdown, "rq-x");
  assert.equal(review?.findings[0]?.severity, "Media");
  assert.equal(review?.findings[0]?.decision, "Corregido: usa `a \\| b`");
});

test("a severity may carry a note, and filler rows are ignored", () => {
  const markdown = [
    "## 1. Revisión de código",
    "- **Independiente:** sí",
    "| Hallazgo | Severidad | Clasificación | Decisión (Diego) |",
    "|---|---|---|---|",
    "| C1 · algo | Baja (plausible) | delegable | Corregido |",
    "| — | — | — | — |",
    "| (ninguno) | (ninguno) | (ninguno) | (ninguno) |",
  ].join("\n");
  const [review] = parseReviewMarkdown(markdown, "rq-x");
  assert.deepEqual(review?.findings, [{ change: "rq-x", severity: "Baja", decision: "Corregido" }]);
});

test("an unreadable review.md is skipped and reported with its path, and the rest is read", () => {
  const dir = mkdtempSync(join(tmpdir(), "ia_dev-reviews-"));
  try {
    mkdirSync(join(dir, "openspec", "changes", "rq-1"), { recursive: true });
    const file = join(dir, "openspec", "changes", "rq-1", "review.md");
    writeFileSync(file, "## 1. Revisión de código\n- **Independiente:** quizá\n");
    mkdirSync(join(dir, "openspec", "changes", "rq-2"), { recursive: true });
    writeFileSync(join(dir, "openspec", "changes", "rq-2", "review.md"), "## 1. Revisión de código\n- **Independiente:** sí\n");
    const { reviews, skipped } = readReviews(dir);
    assert.deepEqual(reviews.map((review) => review.change), ["rq-2"]);
    assert.equal(skipped.length, 1);
    assert.ok(skipped[0]?.startsWith(file));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Reviews written from RQ-011 on name the "owner"; the archived ones keep the old "Diego" wording.
test("both vocabularies (Decisión (Diego) / espera a Diego and Decisión (dueño) / espera al dueño) parse alike", () => {
  const build = (decision: string, wait: string) =>
    [
      "## 1. Revisión de código",
      "- **Independiente:** sí",
      `| Hallazgo | Severidad | Clasificación | ${decision} |`,
      "|---|---|---|---|",
      `| C1 · texto | Alta | ${wait} | Pendiente |`,
      "| C2 · texto | Baja | delegable | Corregido (delegado): ok |",
    ].join("\n");
  const old = parseReviewMarkdown(build("Decisión (Diego)", "espera a Diego"), "rq-x");
  const current = parseReviewMarkdown(build("Decisión (dueño)", "espera al dueño"), "rq-x");
  assert.deepEqual(current, old);
  assert.deepEqual(current[0]?.findings.map((f) => f.decision), ["Pendiente", "Corregido (delegado): ok"]);
});

test("readMergedReviews measures origin/main, not the changes only present in the working folder", () => {
  const dir = mkdtempSync(join(tmpdir(), "ia_dev-merged-"));
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: dir, stdio: "ignore" });
  const write = (folder: string, text: string) => {
    mkdirSync(join(dir, "openspec", "changes", folder), { recursive: true });
    writeFileSync(join(dir, "openspec", "changes", folder, "review.md"), text);
  };
  try {
    git("init", "-q", "-b", "main");
    write("archive/2026-10-25-rq-003-viejo", RQ003);
    git("add", "-A");
    git("commit", "-q", "-m", "merged");
    git("update-ref", "refs/remotes/origin/main", "HEAD");
    write("rq-005-sin-mergear", RQ005); // on disk and even committed, but not in origin/main
    git("add", "-A");
    git("commit", "-q", "-m", "not merged");
    const merged = readMergedReviews(dir);
    assert.deepEqual([...new Set(merged.reviews.map((r) => r.change))], ["rq-003-viejo"]);
    assert.equal(merged.fromDisk, undefined);
    assert.ok(readReviews(dir).reviews.some((r) => r.change === "rq-005-sin-mergear"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("readMergedReviews falls back to the folder on disk, flagged, when there is no origin/main", () => {
  const dir = mkdtempSync(join(tmpdir(), "ia_dev-nomain-"));
  try {
    mkdirSync(join(dir, "openspec", "changes", "rq-005-abierto"), { recursive: true });
    writeFileSync(join(dir, "openspec", "changes", "rq-005-abierto", "review.md"), RQ005);
    const result = readMergedReviews(dir);
    assert.equal(result.fromDisk, true);
    assert.deepEqual([...new Set(result.reviews.map((r) => r.change))], ["rq-005-abierto"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("readMergedReviews works when the project is a subfolder of the repository", () => {
  const dir = mkdtempSync(join(tmpdir(), "ia_dev-sub-"));
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: dir, stdio: "ignore" });
  try {
    const folder = join(dir, "sub", "openspec", "changes", "rq-005-x");
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "review.md"), RQ005);
    git("init", "-q", "-b", "main");
    git("add", "-A");
    git("commit", "-q", "-m", "merged");
    git("update-ref", "refs/remotes/origin/main", "HEAD");
    const result = readMergedReviews(join(dir, "sub"));
    assert.equal(result.fromDisk, undefined);
    assert.deepEqual([...new Set(result.reviews.map((r) => r.change))], ["rq-005-x"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("readMergedReviews falls back to the folder on disk when the tree of origin/main cannot be listed", () => {
  const dir = mkdtempSync(join(tmpdir(), "ia_dev-broken-"));
  try {
    mkdirSync(join(dir, "openspec", "changes", "rq-005-abierto"), { recursive: true });
    writeFileSync(join(dir, "openspec", "changes", "rq-005-abierto", "review.md"), RQ005);
    execFileSync("git", ["init", "-q", "-b", "main"], { cwd: dir, stdio: "ignore" });
    // A ref that resolves to an object missing from the repository: rev-parse --verify fails, so write a dangling ref file.
    mkdirSync(join(dir, ".git", "refs", "remotes", "origin"), { recursive: true });
    writeFileSync(join(dir, ".git", "refs", "remotes", "origin", "main"), "0123456789012345678901234567890123456789\n");
    const result = readMergedReviews(dir);
    assert.equal(result.fromDisk, true);
    assert.equal(result.reviews.length > 0, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
