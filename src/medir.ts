#!/usr/bin/env node
// Read-only measurement of the methodology for a project: review.md (as merged in origin/main), pull requests and issues.
import { realpathSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { computeMetrics } from "./domain/metrics.ts";
import { GH_LIMIT, readIssues, readPullRequests, type Result } from "./infrastructure/github.ts";
import { readMergedReviews } from "./infrastructure/reviews.ts";
import { formatMetrics } from "./metrics-text.ts";

export interface MedirIo {
  out: (text: string) => void;
  err: (text: string) => void;
}

export interface MedirDeps {
  readReviews: typeof readMergedReviews;
  readPullRequests: typeof readPullRequests;
  readIssues: typeof readIssues;
}

const REAL_DEPS: MedirDeps = { readReviews: readMergedReviews, readPullRequests, readIssues };

function isDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function valueOrWarn<T>(result: Result<T[]>, warnings: string[]): T[] {
  if (result.ok) return result.value;
  warnings.push(`Faltan las medidas de GitHub: ${result.reason.split("\n")[0]}`);
  return [];
}

export function medir(argv: string[], io: MedirIo, deps: MedirDeps = REAL_DEPS): Promise<number> {
  return Promise.resolve(measure(argv, io, deps));
}

function measure(argv: string[], io: MedirIo, deps: MedirDeps): number {
  const projectDir = resolve(argv[0] ?? process.cwd());
  if (!isDirectory(projectDir)) {
    io.err(`La ruta no existe o no es un directorio: ${projectDir}`);
    return 1;
  }
  const { reviews, skipped, fromDisk } = deps.readReviews(projectDir);
  const warnings: string[] = skipped.map((file) => `Se omitió un review.md ilegible: ${file}`);
  if (fromDisk) warnings.push("No se pudo leer `origin/main`: las revisiones se leyeron de la carpeta en disco y pueden incluir changes sin mergear.");
  const pullRequests = valueOrWarn(deps.readPullRequests(projectDir), warnings);
  const issues = valueOrWarn(deps.readIssues(projectDir), warnings);
  for (const [what, list] of [["PR", pullRequests], ["issues", issues]] as const) {
    if (list.length >= GH_LIMIT) warnings.push(`Se leyeron ${GH_LIMIT} ${what}, el máximo: puede haber más y las medidas de GitHub quedar incompletas.`);
  }
  const name = projectDir.split(/[\\/]/).filter(Boolean).pop() ?? projectDir;
  io.out(formatMetrics(name, computeMetrics({ reviews, pullRequests, issues }), warnings));
  return 0;
}

// Run only when executed, not when the tests import medir().
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  process.exitCode = await medir(process.argv.slice(2), {
    out: (text) => process.stdout.write(text + "\n"),
    err: (text) => process.stderr.write(text + "\n"),
  });
}
