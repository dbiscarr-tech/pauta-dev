// RQ-078: an approval of the owner noted in design.md or review.md must carry its session and message ids.
// Heuristic on purpose: it does not check that the ids exist (verificar-aprobacion.mjs does, in the security review).
import { strict as assert } from "node:assert";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
// Changes archived up to RQ-075 predate this check; later ones, unnumbered ones and changes in progress are checked.
const LAST_RQ_UNCHECKED = 75;
const isChecked = (archivedName: string) => {
  const rq = /-rq-(\d+)-/.exec(archivedName);
  return !rq || Number(rq[1]) > LAST_RQ_UNCHECKED;
};

const UUID = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const RECORD = new RegExp(`Aprobación: «([^»]+)», \\d{4}-\\d\\d-\\d\\d, sesión ${UUID}, mensaje ${UUID}`, "g");
// Markdown around the label (bold, italics, code) does not change what the line is.
const LABEL = /[*_`]*Aprobación[*_`]*:[*_`]*/g;
const RECORD_LINE = /^\s*(?:(?:[-*+>#]|\d+[.)]|\[[ xX]\])\s*)*Aprobación:/;

/** Lines (1-based) that note an approval without its complete record. */
export function incomplete(markdown: string): number[] {
  const text = markdown.replace(LABEL, "Aprobación:");
  const recorded = new Set([...text.matchAll(RECORD)].map((m) => m[1]));
  const bad: number[] = [];
  text.split("\n").forEach((line, i) => {
    // Table rows are findings: they quote approvals, they do not record them.
    if (line.startsWith("|") || /sin verificar/i.test(line)) return;
    if (RECORD_LINE.test(line)) {
      if (!line.match(RECORD)) bad.push(i + 1);
      return;
    }
    const quotes = [...line.matchAll(/«([^»]+)»/g)].map((m) => m[1]);
    const mention = quotes.length > 0 && /\d{4}-\d\d-\d\d/.test(line) && /aprob|aprueb|autoriz|ratific|decidi|activad/i.test(line) && /dueño/i.test(line);
    if (mention && !quotes.some((q) => recorded.has(q))) bad.push(i + 1);
  });
  return bad;
}

const IDS = "sesión f361b925-ad6b-4b88-9337-986a8076707a, mensaje 10645ea7-b9c8-499f-aeb9-db3ac720c849";
const record = (quote: string) => `Aprobación: «${quote}», 2026-12-27, ${IDS}`;

// The three notes as they were before being corrected (commits 46115e6, b467784 and 0e9a240).
const PAST = {
  rq068: "- **Un cambio a la guía.** **Decidido por el dueño el 2026-12-27**, al aprobar la propuesta («si apruebo», respondiendo a la pregunta con «no» en la revisión de seguridad de la guía).",
  rq075mode: "Modo sin pausas activado por el dueño («si. modo sin pausa», 2026-12-27). Propuse, y quedan sujetas a la aprobación de la propuesta.",
  rq075proposal: "Propuesta aprobada por el dueño («si», 2026-12-27).",
};

test("the notes that two reviews had to complete by hand are reported", () => {
  for (const [name, line] of Object.entries(PAST)) assert.deepEqual(incomplete(line), [1], name);
  // A record of another quote in the same file does not cover them.
  assert.deepEqual(incomplete(`${PAST.rq075proposal}\n\n${record("si. modo sin pausa")}`), [1]);
});

test("the usual words of approval are all seen", () => {
  for (const verb of ["aprobó", "aprueba", "autorizó", "ratifica", "decidió", "dejó activado"]) {
    assert.deepEqual(incomplete(`El dueño ${verb} el cambio («si», 2026-12-27).`), [1], verb);
  }
});

test("a mention with the record of its quote in the same file passes", () => {
  assert.deepEqual(incomplete(`${PAST.rq075proposal}\n\n${record("si")}`), []);
  assert.deepEqual(incomplete(`- ${record("si apruebo")}`), []);
});

test("an «Aprobación:» line must be complete itself", () => {
  assert.deepEqual(incomplete("Aprobación: «si», 2026-12-27"), [1]);
  assert.deepEqual(incomplete(`${record("si")}\nAprobación: «si», 2026-12-27`), [2]);
  const forms = ["- **Aprobación:** «si»", "**Aprobación**: «si», 2026-12-27", "1. Aprobación: «si», 2026-12-27",
    "> Aprobación: «si», 2026-12-27", "`Aprobación`: «si»", "## Aprobación: «si», 2026-12-27", "- [x] Aprobación: «si», 2026-12-27", 'Aprobación: "si", 2026-12-27', "Aprobación: si, 2026-12-27"];
  for (const line of forms) assert.deepEqual(incomplete(line), [1], line);
});

test("a complete record passes with Markdown around its label", () => {
  assert.deepEqual(incomplete(`- **Aprobación:** «si», 2026-12-27, ${IDS}`), []);
  assert.deepEqual(incomplete(`> **Aprobación**: «si», 2026-12-27, ${IDS}`), []);
});

test("changes archived after RQ-075 and unnumbered ones are checked, earlier ones are not", () => {
  assert.equal(isChecked("2026-12-27-rq-075-x"), false);
  assert.equal(isChecked("2026-12-28-rq-076-x"), true);
  assert.equal(isChecked("2026-12-28-arreglo-x"), true);
  assert.equal(isChecked("2026-12-28-corrige-rq-050-x"), false); // declared limit
});

test("«sin verificar», table rows and lines that are not an approval are left alone", () => {
  assert.deepEqual(incomplete("Aprobación: «activa el modo», 2026-12-22 · **sin verificar**"), []);
  assert.deepEqual(incomplete(`| S1 · ${PAST.rq075proposal} | Baja | delegable | Pendiente |`), []);
  assert.deepEqual(incomplete("La regla «Merge Without Review» (2026-12-27) frena mergear sin aprobación humana."), []);
});

test("no change noted an approval without its session and message", () => {
  const base = join(root, "openspec", "changes");
  const dirs = readdirSync(base).filter((n) => n !== "archive").map((n) => join(base, n));
  const archive = join(base, "archive");
  if (existsSync(archive)) dirs.push(...readdirSync(archive).filter(isChecked).map((n) => join(archive, n)));
  const problems: string[] = [];
  for (const dir of dirs) {
    for (const file of ["design.md", "review.md"].map((f) => join(dir, f))) {
      if (existsSync(file)) for (const n of incomplete(readFileSync(file, "utf8"))) problems.push(`${file.slice(root.length)}:${n}`);
    }
  }
  assert.deepEqual(problems, [], "anota «Aprobación: «cita», fecha, sesión <id>, mensaje <uuid>» (standards/method-unattended.md)");
});
