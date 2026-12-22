// RQ-057: the consolidated review.md must say what each reviewer said (review-raw/<n>-<lens>.md).
import { strict as assert } from "node:assert";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const FIRST_ARCHIVED_WITH_RAW = "2026-12-21-rq-057";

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
      independent: !/\*\*Independiente:\*\*\s*no\b/.test(part),
      head: head ? head[1]! : null,
      rows: rowsOf(part),
    };
  });
}

const sameCommit = (a: string, b: string) => a.startsWith(b) || b.startsWith(a);

/** Problems found comparing review.md with its raw reports (empty when faithful). */
export function compare(reviewMd: string, raws: Record<string, string | undefined>): string[] {
  const problems: string[] = [];
  const sections = sectionsOf(reviewMd);
  for (const section of sections) {
    if (!section.independent) continue;
    const key = `${section.n}-${section.lens}`;
    const raw = raws[key];
    if (raw === undefined) { problems.push(`${key}: falta review-raw/${key}.md`); continue; }
    const range = /^Rango:\s*\S*?\.\.\.?([0-9a-f]{7,40})\s*$/m.exec(raw);
    if (!range) problems.push(`${key}: el informe no abre con «Rango: <base>..<cabeza>»`);
    else if (section.head && !sameCommit(range[1]!, section.head)) problems.push(`${key}: la cabeza del informe (${range[1]}) no es la de review.md (${section.head})`);
    const rawRows = rowsOf(raw);
    const sectionRaws = sections.filter((s) => s.n === section.n).flatMap((s) => rowsOf(raws[`${s.n}-${s.lens}`] ?? ""));
    for (const row of section.rows) {
      const mine = rawRows.find((r) => r.id === row.id);
      if (!mine) { problems.push(`${key}: ${row.id} no está en el informe crudo`); continue; }
      if (mine.classification !== row.classification) problems.push(`${key}: ${row.id} cambió la clasificación (${mine.classification} → ${row.classification})`);
      if (mine.severity === row.severity) continue;
      const cited = /duplica ([CS]\d+)/.exec(row.text)?.[1];
      const other = cited ? sectionRaws.find((r) => r.id === cited) : undefined;
      if (!other || other.severity !== row.severity) problems.push(`${key}: ${row.id} cambió la severidad (${mine.severity} → ${row.severity})`);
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

test("a duplicate may take the higher severity of the finding it cites, and only that", () => {
  const md = `${review([C1.replace("Alta", "Media")])}\n## 2. Revisión de seguridad\n\n- **Quién:** x, sobre \`main...abcdef1\`.\n- **Independiente:** sí\n\n${table("| S1 · a.ts:1 duplica C1. | Alta | espera al dueño | Pendiente |")}\n`;
  const raws = {
    "1-codigo": rawOf([C1.replace("Alta", "Media")]),
    "2-seguridad": rawOf(["| S1 · a.ts:1 mismo defecto. | Media | espera al dueño | Pendiente |"]),
  };
  assert.match(compare(md, raws).join("\n"), /S1 cambió la severidad/);
  const sameSection = md.replace("## 2. Revisión de seguridad", "## 1. Revisión de seguridad");
  assert.deepEqual(compare(sameSection, { ...raws, "1-seguridad": raws["2-seguridad"], "1-codigo": rawOf([C1]) }).filter((p) => p.startsWith("1-seguridad")), []);
});

test("every review.md that needs raw reports matches them", () => {
  const base = join(root, "openspec", "changes");
  const dirs: string[] = [];
  for (const name of readdirSync(base)) if (name !== "archive") dirs.push(join(base, name));
  const archive = join(base, "archive");
  if (existsSync(archive)) for (const name of readdirSync(archive)) if (name >= FIRST_ARCHIVED_WITH_RAW) dirs.push(join(archive, name));
  for (const dir of dirs) {
    const file = join(dir, "review.md");
    if (!existsSync(file)) continue;
    const raws: Record<string, string> = {};
    const rawDir = join(dir, "review-raw");
    if (existsSync(rawDir)) for (const f of readdirSync(rawDir)) raws[f.replace(/\.md$/, "")] = readFileSync(join(rawDir, f), "utf8");
    assert.deepEqual(compare(readFileSync(file, "utf8"), raws), [], dir);
  }
});
