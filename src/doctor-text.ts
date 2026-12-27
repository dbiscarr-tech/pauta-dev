// How the doctor's diagnosis reads in the terminal. Pure functions, so the wording is tested.
import { displayPath } from "./domain/agent-dir.ts";
import type { AgentAdapter } from "./domain/types.ts";
import type { Diagnosis, FileStatus } from "./domain/doctor.ts";
import { ownerName } from "./plan-text.ts";

const LABELS: Record<FileStatus, string> = {
  "up-to-date": "up to date",
  missing: "missing",
  edited: "edited",
  outdated: "outdated",
};
// Files the manifest does not list (new) or that the package no longer installs (removed) have no FileStatus.
const NEW_LABEL = "new";
const REMOVED_LABEL = "removed";
const WIDTH = Math.max(NEW_LABEL.length, REMOVED_LABEL.length, ...Object.values(LABELS).map((label) => label.length));

export function formatDiagnosis(diagnosis: Diagnosis, home: string, adapters: AgentAdapter[]): string {
  if (!diagnosis.installed) return "Nothing is installed: there is no manifest. Run `pauta-dev setup` to install.";
  const lines = ["pauta-dev doctor", ""];
  for (const owner of diagnosis.owners) {
    const problems = owner.files.filter((file) => file.status !== "up-to-date");
    const upToDate = owner.files.length - problems.length;
    lines.push(`${ownerName(owner.owner, adapters)} · ${displayPath(owner.directorio ?? "", home)} · pauta-dev ${owner.version} · profile ${owner.profile}`);
    if (owner.gone !== undefined) {
      lines.push(
        `  the folder ${displayPath(owner.directorio ?? "", home)} no longer exists. To forget this installation, delete the "${owner.gone}" entry from ~/.ia_dev/manifiesto.json.`,
      );
      lines.push("");
      continue;
    }
    if (owner.withoutPermissions) lines.push(`  the ${owner.profile} profile installs no permissions here`);
    if (typeof owner.ahead === "number" && owner.ahead > 0 && owner.origin) {
      lines.push(`  the clone is ${owner.ahead} ${owner.ahead === 1 ? "commit" : "commits"} ahead of the installed one (${owner.origin.commit})`);
    } else if (owner.ahead === "unknown" && owner.origin) {
      lines.push(`  cannot compare with the clone: it does not have the installed commit (${owner.origin.commit})`);
    } else if (owner.origin) {
      lines.push(`  installed from commit ${owner.origin.commit}`);
    }
    for (const file of problems) lines.push(`  ${LABELS[file.status].padEnd(WIDTH)}  ${displayPath(file.dest, home)}`);
    for (const dest of owner.added) lines.push(`  ${NEW_LABEL.padEnd(WIDTH)}  ${displayPath(dest, home)}`);
    for (const dest of owner.removed) lines.push(`  ${REMOVED_LABEL.padEnd(WIDTH)}  ${displayPath(dest, home)}`);
    if (upToDate > 0) lines.push(`  ${upToDate} ${upToDate === 1 ? "file" : "files"} up to date`);
    lines.push("");
  }
  const statuses = new Set(diagnosis.owners.flatMap((owner) => owner.files.map((file) => file.status)));
  if (!diagnosis.needsAttention) lines.push("Everything is up to date.");
  else {
    if (statuses.has("edited")) lines.push("Edited files: run `pauta-dev setup --dry-run` to see them in the plan (setup backs them up before replacing them).");
    if (statuses.has("missing") || statuses.has("outdated")) lines.push("Run `pauta-dev setup` to restore missing files and update outdated ones.");
    if (diagnosis.owners.some((owner) => typeof owner.ahead === "number" && owner.ahead > 0)) {
      lines.push("The clone moved after the last setup: run `pauta-dev setup --dry-run` to see what would change, then `pauta-dev setup`.");
    }
    if (diagnosis.owners.some((owner) => owner.added.length > 0 || owner.removed.length > 0)) {
      lines.push("New and removed files: the package installs a different set of files than the manifest lists. Run `pauta-dev setup --dry-run` to see the plan, then `pauta-dev setup` to add the new ones and remove the old.");
    }
  }
  return lines.join("\n");
}
