import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SEVERITIES, type Finding, type Review, type Severity } from "../domain/metrics.ts";

const INDEPENDENT_VALUES = ["sí", "parcial", "no"] as const;
const SECTION_HEADING = /^## \d+\. Revisión/;
const INDEPENDENT_LINE = /^- \*\*Independiente:\*\*\s*(.*)$/;
const SEPARATOR_ROW = /^\|[\s:|-]+\|?$/;
const DATE_PREFIX = /^\d{4}-\d{2}-\d{2}-/;

/** Lowercase without accents, to compare severities and the header ("Critica" matches "Crítica"). */
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** A placeholder row of a review without findings: every cell is empty, a dash or "(ninguno)". */
function isFillerRow(cells: string[]): boolean {
  return cells.every((cell) => /^(|[—–-]+|\(?ninguno\)?)$/i.test(cell.trim()));
}

function parseSeverity(text: string, change: string, row: string): Severity {
  // A note may follow the severity ("Baja (plausible)"): only the first word counts.
  const wanted = fold((text.trim().split(/\s+/)[0] ?? "").replace(/[.,;:()]+$/, ""));
  const found = SEVERITIES.find((severity) => fold(severity) === wanted);
  if (!found) throw new Error(`${change}: unknown severity "${text.trim()}" in finding row: ${row.slice(0, 80)}`);
  return found;
}

function parseIndependent(raw: string | undefined, change: string, section: string): Review["independent"] {
  // Reviews written before RQ-003 have no such line: they were done by the same session that implemented.
  if (raw === undefined) return "no";
  const word = (raw.trim().split(/\s+/)[0] ?? "").replace(/[.,;:()]+$/, "").toLowerCase();
  const found = INDEPENDENT_VALUES.find((value) => value === word);
  if (!found) throw new Error(`${change}: "${section}" has an unknown "Independiente" value "${raw.trim().slice(0, 40)}"`);
  return found;
}

/** Split a table row by its last `count` cells; everything before is the first cell (it may contain `|`). */
function lastCells(row: string, count: number): string[] {
  let rest = row.trim().replace(/\|$/, "");
  const cells: string[] = [];
  for (let i = 0; i < count; i++) {
    let cut = rest.length;
    do cut = rest.lastIndexOf("|", cut - 1);
    while (cut > 0 && rest[cut - 1] === "\\");
    if (cut < 0) return [];
    cells.unshift(rest.slice(cut + 1).trim());
    rest = rest.slice(0, cut);
  }
  return cells;
}

function parseFindings(lines: string[], change: string): Finding[] {
  const findings: Finding[] = [];
  let tail = 0; // columns after the first one; set by the header row
  for (const line of lines) {
    if (!line.startsWith("|") || SEPARATOR_ROW.test(line.trim())) continue;
    if (tail === 0) {
      if (!fold(line).includes("hallazgo")) continue;
      // Reviews before RQ-003 have 3 columns (no "Clasificación"): severity and decision are the last two.
      tail = fold(line).includes("clasificacion") ? 3 : 2;
      continue;
    }
    const cells = lastCells(line, tail);
    if (cells.length === 0) throw new Error(`${change}: malformed finding row: ${line.slice(0, 80)}`);
    // A section may hold several tables (code and security): each one repeats the header.
    if (fold(cells[0] as string) === "severidad") continue;
    if (isFillerRow(cells)) continue;
    const severity = parseSeverity(cells[0] as string, change, line);
    findings.push({ change, severity, decision: cells[tail - 1] as string });
  }
  return findings;
}

/** One Review per "## n. Revisión …" section of a review.md. Throws, naming the change, on an unreadable section. */
export function parseReviewMarkdown(markdown: string, change: string): Review[] {
  const sections: { title: string; lines: string[] }[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    if (SECTION_HEADING.test(line)) sections.push({ title: line.slice(3).trim(), lines: [] });
    else if (line.startsWith("## ")) sections.push({ title: "", lines: [] });
    else sections.at(-1)?.lines.push(line);
  }
  return sections
    .filter((section) => section.title !== "")
    .map((section) => {
      const raw = section.lines.map((line) => INDEPENDENT_LINE.exec(line)).find((match) => match)?.[1];
      return {
        change,
        independent: parseIndependent(raw, change, section.title),
        findings: parseFindings(section.lines, change),
      };
    });
}

export interface ReadReviews {
  reviews: Review[];
  /** Files left out because they could not be read, each with its path and reason. */
  skipped: string[];
  /** Set when the reviews come from the folder on disk because `origin/main` could not be read. */
  fromDisk?: true;
}

function readFolder(dir: string, nameOf: (folder: string) => string, result: ReadReviews): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name, "review.md");
    if (!entry.isDirectory() || entry.name === "archive" || !existsSync(file)) continue;
    try {
      result.reviews.push(...parseReviewMarkdown(readFileSync(file, "utf8"), nameOf(entry.name)));
    } catch (error) {
      result.skipped.push(`${file}: ${(error as Error).message}`);
    }
  }
}

/** Reviews of the open and archived changes of a project; an unreadable file is skipped and reported. */
export function readReviews(projectDir: string): ReadReviews {
  const changes = join(projectDir, "openspec", "changes");
  const result: ReadReviews = { reviews: [], skipped: [] };
  readFolder(changes, (name) => name, result);
  readFolder(join(changes, "archive"), (name) => name.replace(DATE_PREFIX, ""), result);
  return result;
}

const MERGED_REF = "origin/main";
const REVIEW_PATH = /^openspec\/changes\/(archive\/)?([^/]+)\/review\.md$/;

function git(projectDir: string, args: string[]): string {
  // GIT_NO_LAZY_FETCH: in a partial clone, never download a missing object (medir does not fetch).
  const env = { ...process.env, GIT_NO_LAZY_FETCH: "1" };
  return execFileSync("git", args, { cwd: projectDir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024, env });
}

/** Reviews of the changes merged into `origin/main` (as last fetched), so an unmerged change is not measured. Paths are relative to `projectDir`. */
export function readReviewsFromRef(projectDir: string, ref = MERGED_REF): ReadReviews {
  const result: ReadReviews = { reviews: [], skipped: [] };
  const paths = git(projectDir, ["ls-tree", "-r", "--name-only", ref, "--", "openspec/changes"]).split("\n");
  for (const path of paths) {
    const match = REVIEW_PATH.exec(path);
    if (!match || (!match[1] && match[2] === "archive")) continue;
    const change = match[1] ? (match[2] as string).replace(DATE_PREFIX, "") : (match[2] as string);
    try {
      result.reviews.push(...parseReviewMarkdown(git(projectDir, ["show", `${ref}:./${path}`]), change));
    } catch (error) {
      result.skipped.push(`${ref}:${path}: ${(error as Error).message}`);
    }
  }
  return result;
}

/** What `medir` measures: the reviews in `origin/main`; if the project has no such ref, the folder on disk (flagged). */
export function readMergedReviews(projectDir: string): ReadReviews {
  try {
    git(projectDir, ["rev-parse", "--verify", "--quiet", `${MERGED_REF}^{commit}`]);
  } catch {
    return { ...readReviews(projectDir), fromDisk: true };
  }
  try {
    return readReviewsFromRef(projectDir);
  } catch {
    // The ref exists but its tree cannot be listed (for example a partial clone without network).
    return { ...readReviews(projectDir), fromDisk: true };
  }
}
