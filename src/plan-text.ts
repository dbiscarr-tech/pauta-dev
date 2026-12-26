// How the plan and the result read in the terminal. Pure functions, so the wording is tested.
import { displayPath } from "./domain/agent-dir.ts";
import { SHARED_OWNER } from "./domain/desired.ts";
import { writes, type Action, type Plan } from "./domain/plan.ts";
import type { AgentAdapter, ResolvedAgent } from "./domain/types.ts";
import type { ApplyResult } from "./infrastructure/filesystem.ts";

const LABELS: Record<Action, string> = {
  desenlazar: "unlink",
  crear: "create",
  reemplazar: "replace",
  "respaldar-y-reemplazar": "back up and replace",
  igual: "same",
  quitar: "remove",
  conservar: "keep",
};
const WIDTH = Math.max(...Object.values(LABELS).map((label) => label.length));

export function ownerName(owner: string, adapters: AgentAdapter[]): string {
  if (owner === SHARED_OWNER) return "Common (standards and products)";
  return adapters.find((adapter) => adapter.id === owner)?.nombre ?? owner;
}

function changesFiles(plan: Plan): boolean {
  return plan.operations.some((operation) => operation.action !== "igual" && operation.action !== "conservar");
}

/** Whether the plan writes or removes anything, the manifest included, so it needs approval. */
export function hasChanges(plan: Plan): boolean {
  return changesFiles(plan) || plan.manifestChanged;
}

/** The plan's count sentence: files written, and existing files copied to the backups first. */
export function writeSentence(plan: Plan): string {
  const written = plan.operations.filter(writes).length;
  const copies = plan.operations.filter((operation) => operation.backup === true).length;
  const files = (count: number) => `${count} ${count === 1 ? "file" : "files"}`;
  if (copies === 0) return `${files(written)} will be written.`;
  const copied = `${copies} existing ${copies === 1 ? "file" : "files"} will be copied first to ~/.ia_dev/respaldos/`;
  if (written === 0) return `No files will be written; ${copied}.`;
  return `${files(written)} will be written; ${copied}.`;
}

/** Paths inside a reason, written with "~" like the rest of the plan. */
function displayText(text: string, home: string): string {
  return text.replaceAll(home + "/", "~/");
}

export function formatPlan(plan: Plan, agents: ResolvedAgent[], meta: { version: string; profile: string; home: string }): string {
  const { home } = meta;
  const adapters = agents.map((agent) => agent.adapter);
  const lines = [`pauta-dev ${meta.version} plan · profile ${meta.profile}`, ""];
  const owners = [...agents.map((agent) => agent.adapter.id), SHARED_OWNER];
  for (const owner of owners) {
    const operations = plan.operations.filter((operation) => operation.owners[0] === owner);
    const blocked = plan.blocked.filter((entry) => entry.owner === owner);
    if (operations.length === 0 && blocked.length === 0) continue;
    const agent = agents.find((candidate) => candidate.adapter.id === owner);
    lines.push(agent ? `${agent.adapter.nombre} — ${displayPath(agent.dir, home)} (${agent.reason})` : ownerName(owner, adapters));
    if (blocked.length > 0) {
      lines.push("  BLOCKED: nothing is written for this agent.");
      for (const entry of blocked) lines.push(`    ${displayPath(entry.dest, home)}: ${displayText(entry.reason, home)}`);
    }
    const unchanged = operations.filter((operation) => operation.action === "igual").length;
    for (const operation of operations.filter((candidate) => candidate.action !== "igual")) {
      const others = operation.owners.slice(1).map((other) => ownerName(other, adapters));
      const also = others.length > 0 ? `; also ${others.join(", ")}` : "";
      lines.push(`  ${LABELS[operation.action].padEnd(WIDTH)}  ${displayPath(operation.dest, home)} (${operation.reason}${also})`);
    }
    if (unchanged > 0) lines.push(`  ${unchanged} ${unchanged === 1 ? "file unchanged" : "files unchanged"}`);
    lines.push("");
  }
  if (plan.warnings.length > 0) lines.push("Warnings:", ...plan.warnings.map((warning) => `  ${warning}`), "");
  if (plan.manualSteps.length > 0) lines.push("Manual steps (the installer cannot do them):", ...plan.manualSteps.map((step) => `  ${step}`), "");
  if (changesFiles(plan)) lines.push(writeSentence(plan));
  else if (plan.manifestChanged) lines.push("The files are up to date; only the record of what is installed is updated (~/.ia_dev/manifiesto.json).");
  else lines.push("Everything is up to date: there is nothing to write.");
  return lines.join("\n");
}

/** Closes a plan that takes an agent's permissions away, so it is not one more "remove" line among many. */
export function formatLostPermissions(agents: ResolvedAgent[], profile: string, home: string): string {
  return [
    "",
    `WARNING: with the ${profile} profile these folders are left WITHOUT the permission hook:`,
    ...agents.map((agent) => `  ${agent.adapter.nombre} — ${displayPath(agent.dir, home)}`),
    "Their commands will no longer be checked. Restart the sessions that are open: until then they may block every command.",
  ].join("\n");
}

export function formatResult(result: ApplyResult, agents: ResolvedAgent[], plan: Plan, home: string): string {
  const lines: string[] = [];
  if (result.failure) {
    lines.push(`Stopped at ${displayPath(result.failure.dest, home)}: ${result.failure.error}`);
    lines.push(`${result.done.length} operations were done before it stopped; they are not undone automatically.`);
  }
  for (const conflict of result.conflicts) lines.push(`Not touched: ${displayPath(conflict.dest, home)}: ${conflict.reason}.`);
  if (result.backups.length > 0 && result.backupDir) {
    const copies = result.backups.length;
    lines.push(`Backups: ${copies} ${copies === 1 ? "file" : "files"} copied to ${displayPath(result.backupDir, home)}`);
  }
  const blocked = new Set(plan.blocked.map((entry) => entry.owner));
  const installed = agents.filter((agent) => !blocked.has(agent.adapter.id)).map((agent) => agent.adapter.nombre);
  if (!result.failure && installed.length > 0) lines.push(`Done in ${installed.join(", ")}. Restart them to pick up the changes.`);
  const notInstalled = agents.filter((agent) => blocked.has(agent.adapter.id)).map((agent) => agent.adapter.nombre);
  if (notInstalled.length > 0) lines.push(`Not installed in ${notInstalled.join(", ")}: blocked (see the plan).`);
  if (plan.manualSteps.length > 0) lines.push("Pending:", ...plan.manualSteps.map((step) => `  ${step}`));
  return lines.join("\n");
}

/** Parses "1,3" or "1 3" into indexes of a list of `count` items; null when an entry is not valid. */
export function parseSelection(answer: string, count: number): number[] | null {
  const parts = answer.split(/[\s,]+/).filter(Boolean);
  const indexes = parts.map(Number);
  if (indexes.some((index) => !Number.isInteger(index) || index < 1 || index > count)) return null;
  return [...new Set(indexes.map((index) => index - 1))];
}
