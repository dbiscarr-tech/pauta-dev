// The doctor use case: compares the manifest with the disk and with what the package would install today.
// Read-only: it never writes, backs up or removes anything, and it does not create the manifest.
import { existsSync } from "node:fs";
import { SHARED_OWNER } from "./domain/desired.ts";
import { diagnose, type Diagnosis } from "./domain/doctor.ts";
import { normalizeManifest, ownerOf } from "./domain/installations.ts";
import type { ManifestSection } from "./domain/plan.ts";
import { commitsAhead } from "./infrastructure/origin.ts";
import { inspectAll, readManifest, UserError } from "./infrastructure/filesystem.ts";
import { prepareSetup, type Catalog, type Environment } from "./setup.ts";

export function runDoctor(catalog: Catalog, environment: Environment): Diagnosis {
  const { home } = environment;
  const raw = readManifest(home);
  // Every section is checked against its own recorded folder: environment variables play no part.
  const recorded: Environment = { ...environment, env: {} };
  const manifest = raw ? normalizeManifest(raw, catalog.adapters, home) : null;
  const sections = Object.entries(manifest?.secciones ?? {});
  const profileOf = (owner: string, name: string) => {
    const profile = catalog.profiles.find((candidate) => candidate.nombre === name);
    if (!profile) throw new UserError(`The ${owner} installation uses the ${name} profile, which this package does not have.`);
    return profile;
  };
  for (const [key, section] of sections) {
    const owner = ownerOf(key);
    profileOf(owner, section.perfil);
    if (owner !== SHARED_OWNER && !catalog.adapters.some((adapter) => adapter.id === owner)) {
      throw new UserError(`The manifest lists ${owner}, an agent this package does not know.`);
    }
  }

  // A section with files whose folder is gone is reported as such and not compared. The key is shown as the file writes it.
  const isGone = (section: ManifestSection) =>
    Object.keys(section.archivos).length > 0 && section.directorio !== undefined && !existsSync(section.directorio);
  const gone = new Map<string, string>();
  for (const [key, section] of sections) {
    if (isGone(section)) gone.set(key, raw?.secciones[key] ? key : ownerOf(key));
  }

  // What the package would install for each section, with the folders and shared root that section records.
  const wantedBy = (owner: string, files: { dest: string; sha: string; owners: string[] }[]) =>
    new Map(files.filter((file) => file.owners.includes(owner)).map((file) => [file.dest, file.sha] as const));
  const agentSections = sections.filter(([key]) => ownerOf(key) !== SHARED_OWNER);
  const desired = new Map<string, Map<string, string>>();
  for (const [key, section] of sections) {
    if (gone.has(key)) continue;
    const owner = ownerOf(key);
    const profile = profileOf(owner, section.perfil);
    if (owner !== SHARED_OWNER) {
      const dir = section.directorio!;
      desired.set(key, wantedBy(owner, prepareSetup(catalog, [owner], profile, recorded, { dirs: { [owner]: dir }, comun: section.comun! }).desired));
      continue;
    }
    // The shared section is compared using the folder of any agent section, with its own shared folder and profile.
    const [agentKey, agent] = agentSections[0] ?? [];
    if (!agentKey || !agent) continue;
    const agentOwner = ownerOf(agentKey);
    const folders = { dirs: { [agentOwner]: agent.directorio! }, comun: section.directorio! };
    desired.set(key, wantedBy(SHARED_OWNER, prepareSetup(catalog, [agentOwner], profile, recorded, folders).desired));
  }

  const registered = sections
    .filter(([key]) => !gone.has(key))
    .flatMap(([, section]) => Object.keys(section.archivos));
  const ahead = new Map<string, number | "unknown">();
  for (const [key, section] of sections) {
    const count = !gone.has(key) && section.origen ? commitsAhead(section.origen) : null;
    if (count !== null) ahead.set(key, count);
  }
  const withoutPermissions = new Set(
    agentSections
      .filter(([key, section]) => {
        const owner = ownerOf(key);
        return catalog.adapters.some((adapter) => adapter.id === owner && adapter.permisos) && !profileOf(owner, section.perfil).permisos;
      })
      .map(([key]) => key),
  );
  return diagnose({ manifest, states: inspectAll(registered, home), desired, gone, ahead, withoutPermissions });
}
