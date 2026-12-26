#!/usr/bin/env node
// Entry point of the `ia_dev` command: arguments, questions and output. The rules live in src/domain.
import { realpathSync } from "node:fs";
import { homedir } from "node:os";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { runDoctor } from "./doctor.ts";
import { formatDiagnosis } from "./doctor-text.ts";
import { agentsLosingPermissions } from "./domain/permissions.ts";
import { formatLostPermissions, formatPlan, formatResult, hasChanges, parseSelection } from "./plan-text.ts";
import { UserError } from "./infrastructure/filesystem.ts";
import { applySetup, DEFAULT_PROFILE, detectAgents, installedProfiles, loadCatalog, prepareSetup, type Catalog, type Environment, type PreparedSetup } from "./setup.ts";

const USAGE = `Usage: ia_dev setup [options]
     ia_dev doctor

Installs the pauta-dev rules, standards and skills in your coding agents.
Shows the plan with every file and asks for approval before writing.

doctor compares what is installed with the manifest and with the package, writing nothing
(exit code 0 if everything is up to date, 1 if something needs a look).

Options:
  --agente <id>    Agent to install in; repeat it for several (without it, you are asked)
  --perfil <name>  What gets installed (default: the installed one, or ${DEFAULT_PROFILE} for a first install)
  --dry-run        Only shows the plan
  --yes            Applies without asking (requires --agente)
  --version        Shows the version
  --help           Shows this help
`;

export interface Io {
  out: (text: string) => void;
  err: (text: string) => void;
  /** Whether stdin, stdout and stderr are all terminals. */
  interactive: boolean;
  /** Asks a question; null when the user cancels (Ctrl-C or end of input). */
  ask: (question: string) => Promise<string | null>;
  environment: Environment;
  catalog?: Catalog;
  now?: Date;
}

/** Runs the command and returns its exit code. */
export async function main(argv: string[], io: Io): Promise<number> {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        agente: { type: "string", multiple: true },
        perfil: { type: "string" },
        "dry-run": { type: "boolean" },
        yes: { type: "boolean" },
        version: { type: "boolean" },
        help: { type: "boolean" },
      },
    });
  } catch (error) {
    io.err(`${error instanceof Error ? error.message : String(error)}\n\n${USAGE}`);
    return 1;
  }
  const { values, positionals } = parsed;
  const catalog = io.catalog ?? loadCatalog(io.environment.root);

  if (values.version) {
    io.out(catalog.version);
    return 0;
  }
  if (values.help || positionals.length === 0) {
    io.out(USAGE);
    return 0;
  }
  if (positionals[0] === "doctor" && positionals.length === 1) {
    try {
      const diagnosis = runDoctor(catalog, io.environment);
      io.out(formatDiagnosis(diagnosis, io.environment.home, catalog.adapters));
      return diagnosis.needsAttention ? 1 : 0;
    } catch (error) {
      if (!(error instanceof UserError)) throw error;
      io.err(error.message);
      return 1;
    }
  }
  if (positionals[0] !== "setup" || positionals.length > 1) {
    io.err(`Unknown command: ${positionals.join(" ")}\n\n${USAGE}`);
    return 1;
  }

  const validAgents = catalog.adapters.map((adapter) => adapter.id);
  const unknownAgents = (values.agente ?? []).filter((id) => !validAgents.includes(id));
  if (unknownAgents.length > 0) {
    io.err(`Unknown agent: ${unknownAgents.join(", ")}. The valid ones are: ${validAgents.join(", ")}.`);
    return 1;
  }
  const profileName = values.perfil;
  if (profileName !== undefined && !catalog.profiles.some((profile) => profile.nombre === profileName)) {
    io.err(`Unknown profile: ${profileName}. The available ones are: ${catalog.profiles.map((profile) => profile.nombre).join(", ")}.`);
    return 1;
  }
  if (values.yes && !values.agente) {
    io.err("--yes requires naming the agents with --agente, so it does not install in one you did not choose.");
    return 1;
  }

  const agentIds = values.agente ? [...new Set(values.agente)] : await chooseAgents(catalog, io);
  if (agentIds === null) return cancelled(io);
  if (agentIds.length === 0) {
    io.err(io.interactive ? "You chose no agents: nothing was written." : "Name the agents with --agente (there is no terminal to ask).");
    return io.interactive ? 0 : 1;
  }

  let profile = profileName;
  if (profile === undefined) {
    let installed: string[];
    try {
      installed = installedProfiles(catalog, agentIds, io.environment);
    } catch (error) {
      if (!(error instanceof UserError)) throw error;
      io.err(error.message);
      return 1;
    }
    // One installed profile is kept; with several, or one this package no longer has, nothing is chosen for the user.
    const proposed = installed.length === 0 ? DEFAULT_PROFILE : installed.length === 1 && catalog.profiles.some((candidate) => candidate.nombre === installed[0]) ? installed[0]! : null;
    if (!values.yes && io.interactive) {
      const chosen = await chooseProfile(catalog, io, proposed, installed);
      if (chosen === null) return cancelled(io);
      profile = chosen;
    } else if (proposed !== null) {
      profile = proposed;
    } else {
      io.err(`These folders have these profiles installed: ${installed.join(", ")}. Name one with --perfil.`);
      return 1;
    }
  }
  const chosenProfile = catalog.profiles.find((candidate) => candidate.nombre === profile);
  if (!chosenProfile) throw new Error(`the package has no ${profile} profile`);

  let prepared: PreparedSetup;
  try {
    prepared = prepareSetup(catalog, agentIds, chosenProfile, io.environment);
  } catch (error) {
    if (!(error instanceof UserError)) throw error;
    io.err(error.message);
    return 1;
  }
  const anyBlocked = prepared.plan.blocked.length > 0;
  const { home } = io.environment;
  io.out(formatPlan(prepared.plan, prepared.agents, { version: catalog.version, profile, home }));
  const withoutPermissions = chosenProfile.permisos
    ? prepared.agents.filter((agent) => !agent.adapter.permisos).map((agent) => agent.adapter.nombre)
    : [];
  if (withoutPermissions.length > 0) {
    io.out(`Permissions: pauta-dev does not ship them for ${withoutPermissions.join(", ")}; set them up following "Permissions of the other agents" in the pauta-dev README.`);
  }

  const losing = agentsLosingPermissions(prepared.agents, prepared.plan.operations, prepared.desired, home);
  if (losing.length > 0) io.out(formatLostPermissions(losing, profile, home));

  if (values["dry-run"]) return 0;
  if (!hasChanges(prepared.plan)) return anyBlocked ? 1 : 0;
  if (!values.yes) {
    if (!io.interactive) {
      io.err("Approval is missing: review the plan and run it again with --yes, or in a terminal.");
      return 1;
    }
    const answer = await io.ask("Apply this plan? [y/N] ");
    if (answer === null) return cancelled(io);
    if (!isYes(answer)) {
      io.out("Not applied: nothing was written.");
      return 0;
    }
    if (losing.length > 0) {
      const confirmation = await io.ask("Remove the permission hook? [y/N] ");
      if (confirmation === null) return cancelled(io);
      if (!isYes(confirmation)) {
        io.out("Not applied: nothing was written.");
        return 0;
      }
    }
  } else if (losing.length > 0 && profileName === undefined) {
    io.err("This removes the permission hook: name the profile with --perfil to confirm it. Nothing was written.");
    return 1;
  }

  const result = applySetup(prepared, io.environment, io.now);
  io.out(formatResult(result, prepared.agents, prepared.plan, home));
  return result.failure || result.conflicts.length > 0 || anyBlocked ? 1 : 0;
}

const isYes = (answer: string): boolean => /^(y|yes|s|si|sí)$/i.test(answer.trim());

function cancelled(io: Io): number {
  io.out("\nCancelled: nothing was written.");
  return 0;
}

async function chooseAgents(catalog: Catalog, io: Io): Promise<string[] | null> {
  if (!io.interactive) return [];
  const options = detectAgents(catalog, io.environment);
  const list = options.map(({ agent, detected }, index) => `  ${index + 1}. ${agent.adapter.nombre}${detected ? " (detected)" : ""}`);
  for (;;) {
    const answer = await io.ask(`Which agents should I install in? Type their numbers separated by commas.\n${list.join("\n")}\n> `);
    if (answer === null) return null;
    const selection = parseSelection(answer, options.length);
    if (selection) return selection.map((index) => options[index]!.agent.adapter.id);
    io.err(`Type numbers from 1 to ${options.length}, for example "1,3".`);
  }
}

/** Asks for the profile; `proposed` is what Enter takes, or null when the user has to choose. */
async function chooseProfile(catalog: Catalog, io: Io, proposed: string | null, installed: string[]): Promise<string | null> {
  const profiles = catalog.profiles.toSorted((a, b) => (a.nombre === DEFAULT_PROFILE ? -1 : b.nombre === DEFAULT_PROFILE ? 1 : 0));
  const list = profiles.map((profile, index) => `  ${index + 1}. ${profile.nombre}: ${profile.descripcion}`);
  const hint = proposed === null ? `(installed here: ${installed.join(", ")})` : `(Enter: ${proposed})`;
  for (;;) {
    const answer = await io.ask(`Which profile? ${hint}\n${list.join("\n")}\n> `);
    if (answer === null) return null;
    if (answer.trim() === "" && proposed !== null) return proposed;
    const selection = parseSelection(answer, profiles.length);
    if (selection?.length === 1) return profiles[selection[0]!]!.nombre;
    io.err(`Type a number from 1 to ${profiles.length}.`);
  }
}

function terminalIo(): Io {
  const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY && process.stderr.isTTY);
  return {
    out: (text) => process.stdout.write(text + "\n"),
    err: (text) => process.stderr.write(text + "\n"),
    interactive,
    ask: async (question) => {
      const prompt = createInterface({ input: process.stdin, output: process.stderr });
      const controller = new AbortController();
      prompt.on("SIGINT", () => controller.abort());
      prompt.on("close", () => controller.abort());
      try {
        return await prompt.question(question, { signal: controller.signal });
      } catch {
        return null;
      } finally {
        prompt.close();
      }
    },
    environment: { env: process.env, home: homedir() },
  };
}

// Run only when executed (also through the npm bin link), not when the tests import main().
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  process.exitCode = await main(process.argv.slice(2), terminalIo());
}
