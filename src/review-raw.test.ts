// RQ-057: the consolidated review.md must say what each reviewer said (review-raw/<n>-<lens>.md).
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
// Changes archived up to RQ-056 have no raw reports; any other archived change (RQ-057 on, or without an RQ number) needs them.
const LAST_RQ_WITHOUT_RAW = 56;
const needsRaw = (archivedName: string) => {
  const rq = /-rq-(\d+)-/.exec(archivedName);
  return !rq || Number(rq[1]) > LAST_RQ_WITHOUT_RAW;
};

interface Row { id: string; severity: string; classification: string; text: string }
interface Section { n: string; lens: "codigo" | "seguridad"; independent: boolean; head: string | null; rows: Row[] }

const ROW = /^\|\s*([CS]\d+) · (.*)\|\s*(Crítica|Alta|Media|Baja|Info)\s*\|\s*(delegable|espera al dueño)\s*\|/;

/** Finding rows of a markdown table, in order. */
export function rowsOf(text: string): Row[] {
  const rows: Row[] = [];
  for (const line of text.split("\n")) {
    const m = ROW.exec(line);
    if (m) rows.push({ id: m[1]!, text: m[2]!, severity: m[3]!, classification: m[4]! });
  }
  return rows;
}

/** The numbered sections of review.md (one per review). */
export function sectionsOf(reviewMd: string): Section[] {
  const parts = reviewMd.split(/^(?=## \d+\. Revisión de )/m).filter((p) => /^## \d+\. Revisión de /.test(p));
  return parts.map((part) => {
    const heading = /^## (\d+)\. Revisión de (código|seguridad)/.exec(part)!;
    const head = /sobre `[^`]*?\.\.\.?([0-9a-f]{7,40})`/.exec(part);
    return {
      n: heading[1]!,
      lens: heading[2] === "código" ? "codigo" : "seguridad",
      independent: !/^- \*\*Independiente:\*\*\s*no\b/m.test(part),
      head: head ? head[1]! : null,
      rows: rowsOf(part),
    };
  });
}

const sameCommit = (a: string, b: string) => a.startsWith(b) || b.startsWith(a);
const RANK: Record<string, number> = { Info: 0, Baja: 1, Media: 2, Alta: 3, Crítica: 4 };
const looksLikeRow = (line: string) => /^\|\s*[CS]\d+\b/.test(line);
const unparsed = (text: string) => text.split("\n").filter((l) => looksLikeRow(l) && !ROW.test(l));

/** Problems found comparing review.md with its raw reports (empty when faithful). */
export function compare(reviewMd: string, raws: Record<string, string | undefined>): string[] {
  const problems: string[] = [];
  const sections = sectionsOf(reviewMd);
  if (sections.length === 0) problems.push("review.md no tiene ninguna sección «## N. Revisión de código|seguridad»");
  const headings = reviewMd.split("\n").filter((l) => /^#{2,3} \d+\./.test(l)).length;
  if (headings !== sections.length) problems.push(`review.md tiene ${headings} encabezados numerados y solo ${sections.length} se reconocen`);
  for (const l of unparsed(reviewMd)) problems.push(`review.md: fila que no encaja en el formato (Hallazgo | Severidad | Clasificación): ${l.slice(0, 60)}`);
  for (const key of Object.keys(raws)) {
    const section = sections.find((x) => `${x.n}-${x.lens}` === key);
    if (!section) problems.push(`${key}: el informe crudo no tiene su sección en review.md`);
    else if (!section.independent) problems.push(`${key}: la sección dice «Independiente: no» y tiene informe crudo`);
  }
  const allRaw = sections.flatMap((s) => rowsOf(raws[`${s.n}-${s.lens}`] ?? "").map((r) => ({ ...r, lens: s.lens })));
  for (const section of sections) {
    if (!section.independent) continue;
    const key = `${section.n}-${section.lens}`;
    const raw = raws[key];
    if (raw === undefined) { problems.push(`${key}: falta review-raw/${key}.md`); continue; }
    const range = /^Rango:\s*([0-9a-f]{7,40})\.\.\.?([0-9a-f]{7,40})\s*$/m.exec(raw.trimStart().split("\n")[0] ?? "");
    if (!range) problems.push(`${key}: el informe no abre con «Rango: <base>..<cabeza>» (SHA de 7 a 40 caracteres)`);
    else if (!section.head) problems.push(`${key}: review.md no dice «sobre \`<base>...<commit>\`»`);
    else if (!sameCommit(range[2]!, section.head)) problems.push(`${key}: la cabeza del informe (${range[2]}) no es la de review.md (${section.head})`);
    for (const l of unparsed(raw)) problems.push(`${key}: fila del informe que no encaja en el formato: ${l.slice(0, 60)}`);
    const rawRows = rowsOf(raw);
    if (rawRows.length === 0 && !/sin hallazgos/i.test(raw)) problems.push(`${key}: el informe no trae filas reconocibles ni dice «sin hallazgos»`);
    for (const row of section.rows) {
      const mine = rawRows.find((r) => r.id === row.id);
      if (!mine) { problems.push(`${key}: ${row.id} no está en el informe crudo`); continue; }
      if (mine.classification !== row.classification) problems.push(`${key}: ${row.id} cambió la clasificación (${mine.classification} → ${row.classification})`);
      if (mine.severity === row.severity) continue;
      // Same defect in both lenses: the row may rise to the higher severity of the other lens's row, never fall.
      const cited = /duplica ([CS]\d+)/.exec(row.text)?.[1];
      const other = cited ? allRaw.find((r) => r.id === cited && r.lens !== section.lens) : undefined;
      const rises = other !== undefined && other.severity === row.severity && RANK[row.severity]! > RANK[mine.severity]!;
      if (!rises) problems.push(`${key}: ${row.id} cambió la severidad (${mine.severity} → ${row.severity})`);
    }
    for (const r of rawRows) {
      if (!section.rows.some((row) => row.id === r.id)) problems.push(`${key}: ${r.id} del informe crudo falta en review.md`);
    }
  }
  return problems;
}

const table = (...rows: string[]) => ["| Hallazgo | Severidad | Clasificación | Decisión (dueño) |", "|---|---|---|---|", ...rows].join("\n");
const review = (rows: string[], extra = "") => `# Revisiones\n\n## 1. Revisión de código\n\n- **Quién:** x, sobre \`main...abcdef1\`.\n- **Independiente:** sí${extra}\n\n${table(...rows)}\n`;
const rawOf = (rows: string[], head = "abcdef1") => `Rango: 1234567..${head}\n\n${table(...rows)}\n`;
const C1 = "| C1 · a.ts:1 falla. Escenario: x. | Alta | espera al dueño | Pendiente |";

test("a faithful consolidation passes", () => {
  assert.deepEqual(compare(review([C1]), { "1-codigo": rawOf([C1]) }), []);
});

test("a changed severity or classification is reported", () => {
  const medium = C1.replace("Alta", "Media");
  assert.match(compare(review([medium]), { "1-codigo": rawOf([C1]) }).join("\n"), /C1 cambió la severidad \(Alta → Media\)/);
  const delegable = C1.replace("espera al dueño", "delegable");
  assert.match(compare(review([delegable]), { "1-codigo": rawOf([C1]) }).join("\n"), /C1 cambió la clasificación/);
});

test("a finding dropped or invented while consolidating is reported", () => {
  const C2 = "| C2 · b.ts:2 otra. | Baja | delegable | Pendiente |";
  assert.match(compare(review([C1]), { "1-codigo": rawOf([C1, C2]) }).join("\n"), /C2 del informe crudo falta en review.md/);
  assert.match(compare(review([C1, C2]), { "1-codigo": rawOf([C1]) }).join("\n"), /C2 no está en el informe crudo/);
});

test("a missing report, a missing range or another head is reported", () => {
  assert.match(compare(review([C1]), {}).join("\n"), /falta review-raw\/1-codigo.md/);
  assert.match(compare(review([C1]), { "1-codigo": table(C1) }).join("\n"), /no abre con «Rango/);
  assert.match(compare(review([C1]), { "1-codigo": rawOf([C1], "fffffff") }).join("\n"), /no es la de review.md/);
});

test("a section reviewed by the same session has no separate report", () => {
  assert.deepEqual(compare(review([C1], " no").replace("sí no", "no"), {}), []);
});

const secSection = (n: string, rows: string[], extra = "") => `\n## ${n}. Revisión de seguridad\n\n- **Quién:** x, sobre \`main...abcdef1\`.\n- **Independiente:** sí${extra}\n\n${table(...rows)}\n`;
const S1 = (sev: string, text = "a.ts:1 mismo defecto.") => `| S1 · ${text} | ${sev} | espera al dueño | Pendiente |`;

test("a duplicate may rise to the higher severity of the other lens, across sections, and only that", () => {
  const code = rawOf([C1]); // Alta
  const sec = rawOf([S1("Media")]);
  const raws = { "1-codigo": code, "2-seguridad": sec };
  assert.deepEqual(compare(review([C1]) + secSection("2", [S1("Alta", "a.ts:1 duplica C1.")]), raws), []);
  // lowering, citing the same lens, citing nothing or citing a row with another severity are reported
  const high = rawOf([S1("Alta"), "| S2 · b.ts:2 otra. | Baja | espera al dueño | Pendiente |"]);
  const lower = review([C1]) + secSection("2", [S1("Baja", "a.ts:1 duplica S2."), "| S2 · b.ts:2 otra. | Baja | espera al dueño | Pendiente |"]);
  assert.match(compare(lower, { "1-codigo": code, "2-seguridad": high }).join("\n"), /S1 cambió la severidad \(Alta → Baja\)/);
  assert.match(compare(review([C1]) + secSection("2", [S1("Alta", "a.ts:1 sin cita.")]), raws).join("\n"), /S1 cambió la severidad \(Media → Alta\)/);
  assert.match(compare(review([C1]) + secSection("2", [S1("Crítica", "a.ts:1 duplica C1.")]), raws).join("\n"), /S1 cambió la severidad/);
});

test("rows that do not fit the format, empty reports and unrecognized headings are reported", () => {
  const odd = "| C1: a.ts:1 falla. | Alta | espera al dueño | Pendiente |";
  assert.match(compare(review([odd]), { "1-codigo": rawOf([odd]) }).join("\n"), /fila que no encaja/);
  assert.match(compare(review([]), { "1-codigo": rawOf([]) }).join("\n"), /ni dice «sin hallazgos»/);
  assert.deepEqual(compare(review([]), { "1-codigo": rawOf([]) + "\nSin hallazgos.\n" }), []);
  assert.match(compare("# Revisiones\n\n## 1. Revision de codigo\n", {}).join("\n"), /ninguna sección/);
  assert.match(compare(review([C1]) + "\n## 2. Revisión (seguridad)\n", { "1-codigo": rawOf([C1]) }).join("\n"), /encabezados numerados/);
});

test("a raw report without its section, or in a section that says «Independiente: no», is reported", () => {
  assert.match(compare(review([C1]), { "1-codigo": rawOf([C1]), "2-seguridad": rawOf([S1("Alta")]) }).join("\n"), /2-seguridad: el informe crudo no tiene su sección/);
  const same = review([C1], " no").replace("sí no", "no");
  assert.match(compare(same, { "1-codigo": rawOf([C1]) }).join("\n"), /dice «Independiente: no» y tiene informe crudo/);
  // a note that merely contains the words does not exempt the section
  const note = review([C1.replace("Alta", "Media")], "\n- **Nota:** no cambia que **Independiente:** no aplicaba antes");
  assert.match(compare(note, { "1-codigo": rawOf([C1]) }).join("\n"), /cambió la severidad/);
});

test("the section must say which commit it reviewed, and the range needs both ends", () => {
  const noHead = review([C1]).replace(/, sobre `[^`]*`/, "");
  assert.match(compare(noHead, { "1-codigo": rawOf([C1]) }).join("\n"), /no dice «sobre/);
  assert.match(compare(review([C1]), { "1-codigo": rawOf([C1]).replace("1234567..", "..") }).join("\n"), /no abre con «Rango/);
});

test("every review.md that needs raw reports matches them", () => {
  const base = join(root, "openspec", "changes");
  const dirs: string[] = [];
  for (const name of readdirSync(base)) if (name !== "archive") dirs.push(join(base, name));
  const archive = join(base, "archive");
  if (existsSync(archive)) for (const name of readdirSync(archive)) if (needsRaw(name)) dirs.push(join(archive, name));
  for (const dir of dirs) {
    const file = join(dir, "review.md");
    if (!existsSync(file)) { assert.ok(!dir.includes(`${join("changes", "archive")}`), `${dir}: un change archivado necesita review.md`); continue; }
    const raws: Record<string, string> = {};
    const rawDir = join(dir, "review-raw");
    if (existsSync(rawDir)) for (const f of readdirSync(rawDir)) raws[f.replace(/\.md$/, "")] = readFileSync(join(rawDir, f), "utf8");
    assert.deepEqual(compare(readFileSync(file, "utf8"), raws), [], dir);
  }
});

/** The merge base with main, or null where it cannot be known (no main, CI merge commit). */
function mergeBase(from = "main"): string | null {
  if (process.env.CI) return null;
  try { return execFileSync("git", ["merge-base", from, "HEAD"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; }
}

test("the range of a change in progress starts at the merge base with main or the integration branch", () => {
  const base = mergeBase();
  if (!base) return;
  const changes = join(root, "openspec", "changes");
  // In autonomous mode (RQ-071) a requirement starts at the integration branch.
  const bases = [base, mergeBase("origin/integracion")].filter((b) => b !== null);
  for (const name of readdirSync(changes)) {
    const rawDir = join(changes, name, "review-raw");
    if (name === "archive" || !existsSync(rawDir)) continue;
    for (const f of readdirSync(rawDir)) {
      const range = /^Rango:\s*([0-9a-f]{7,40})\./m.exec(readFileSync(join(rawDir, f), "utf8"));
      assert.ok(range && bases.some((b) => sameCommit(range[1]!, b)), `${name}/${f}: la base del rango no es el merge-base con main ni con origin/integracion (${base.slice(0, 7)})`);
    }
  }
});
