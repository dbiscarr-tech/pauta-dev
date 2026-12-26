import { adapterPath } from "./agent-dir.ts";
import type { DesiredFile } from "./desired.ts";
import type { Operation } from "./plan.ts";
import type { ResolvedAgent } from "./types.ts";

/**
 * The agents a plan leaves without their permissions: it removes installed permission files and the new
 * installation puts none there. Dropping one file of the hook while keeping others does not count.
 */
export function agentsLosingPermissions(
  agents: ResolvedAgent[],
  operations: readonly Operation[],
  desired: readonly DesiredFile[],
  home: string,
): ResolvedAgent[] {
  return agents.filter((agent) => {
    if (!agent.adapter.permisos) return false;
    const target = adapterPath(agent.adapter.permisos.destino, agent, home);
    const inside = (dest: string): boolean => dest === target || dest.startsWith(target + "/");
    return operations.some((operation) => operation.action === "quitar" && inside(operation.dest)) && !desired.some((file) => inside(file.dest));
  });
}
