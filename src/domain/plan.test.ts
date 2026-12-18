import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildDesiredFiles, SHARED_OWNER, sha256 } from "./desired.ts";
import { agents, bytes, CONTENT, HOME, PERSONAL } from "./fixtures.test-helpers.ts";
import { planSetup, writes, type DestState, type Manifest, type ManifestSection, type PlanInput } from "./plan.ts";
import type { ContentProfile } from "./types.ts";

const RULES = "/home/ana/.codex/AGENTS.md";
const SKILL = "/home/ana/.agents/skills/revisar-cambio/SKILL.md";
const ONLY_SKILL: ContentProfile = { ...PERSONAL, estandares: false, productos: false, skills: ["revisar-cambio"] };

function input(overrides: Omit<Partial<PlanInput>, "profile"> & { ids?: string[]; profile?: ContentProfile } = {}): PlanInput {
  const { ids = ["codex"], profile = ONLY_SKILL, ...rest } = overrides;
  const desired = buildDesiredFiles({ agents: agents(ids), profile, content: CONTENT, home: HOME, sharedRoot: `${HOME}/.claude` });
  return {
    version: "0.2.0",
    profile: profile.nombre,
    installations: [...ids, SHARED_OWNER].map((owner) => ({
      owner,
      key: owner,
      directorio: owner === SHARED_OWNER ? `${HOME}/.claude` : `${HOME}/.${owner}`,
      comun: `${HOME}/.claude`,
    })),
    desired: desired.files,
    notices: desired.notices,
    manualSteps: desired.manualSteps,
    states: new Map(),
    previous: null,
    ...rest,
  };
}

function shaOf(dest: string, base = input()): string {
  const file = base.desired.find((desired) => desired.dest === dest);
  if (!file) throw new Error(`${dest} is not desired`);
  return file.sha;
}

function actionOf(plan: ReturnType<typeof planSetup>, dest: string) {
  return plan.operations.find((operation) => operation.dest === dest);
}

function states(entries: Record<string, DestState>): ReadonlyMap<string, DestState> {
  return new Map(Object.entries(entries));
}

const USER_FILE: DestState = { kind: "file", sha: sha256(bytes("mis reglas")) };

test("creates what does not exist", () => {
  const plan = planSetup(input());
  assert.equal(actionOf(plan, RULES)?.action, "crear");
  assert.equal(actionOf(plan, SKILL)?.action, "crear");
  assert.ok(plan.operations.every(writes));
});

test("leaves a file that already has the same content", () => {
  const plan = planSetup(input({ states: states({ [RULES]: { kind: "file", sha: shaOf(RULES) } }) }));
  assert.equal(actionOf(plan, RULES)?.action, "igual");
  assert.equal(actionOf(plan, RULES)?.content, undefined);
});

test("backs up a file of the user before replacing it", () => {
  const operation = actionOf(planSetup(input({ states: states({ [RULES]: USER_FILE }) })), RULES);
  assert.equal(operation?.action, "respaldar-y-reemplazar");
  assert.equal(operation?.reason, "existing file");
});

test("replaces without backup a file the previous version installed and nobody edited", () => {
  const old = sha256(bytes("versión 0.1.0"));
  const previous: Manifest = { secciones: { codex: { version: "0.1.0", perfil: "personal", archivos: { [RULES]: old } } } };
  const operation = actionOf(planSetup(input({ previous, states: states({ [RULES]: { kind: "file", sha: old } }) })), RULES);
  assert.equal(operation?.action, "reemplazar");
});

test("backs up an installed file the user edited", () => {
  const previous: Manifest = {
    secciones: { codex: { version: "0.1.0", perfil: "personal", archivos: { [RULES]: sha256(bytes("versión 0.1.0")) } } },
  };
  const operation = actionOf(planSetup(input({ previous, states: states({ [RULES]: USER_FILE }) })), RULES);
  assert.equal(operation?.action, "respaldar-y-reemplazar");
  assert.equal(operation?.reason, "edited by the user");
});

test("marks the existing files that are copied before a write or a removal, and no others", () => {
  const old = sha256(bytes("versión 0.1.0"));
  const gone = "/home/ana/.agents/skills/vieja/SKILL.md";
  const previous: Manifest = {
    secciones: { codex: { version: "0.1.0", perfil: "personal", archivos: { [RULES]: old, [gone]: old } } },
  };
  const plan = planSetup(input({ previous, states: states({ [RULES]: { kind: "file", sha: old }, [gone]: { kind: "file", sha: old } }) }));
  assert.equal(actionOf(plan, RULES)?.backup, true);
  assert.equal(actionOf(plan, gone)?.action, "quitar");
  assert.equal(actionOf(plan, gone)?.backup, true);
  assert.equal(actionOf(planSetup(input({ states: states({ [RULES]: USER_FILE }) })), RULES)?.backup, true);
  assert.equal(actionOf(planSetup(input()), RULES)?.backup, undefined, "a new file has nothing to copy");
  assert.equal(actionOf(planSetup(input({ states: states({ [RULES]: { kind: "file", sha: shaOf(RULES) } }) })), RULES)?.backup, undefined);
  const link: DestState = { kind: "symlink", target: "/home/ana/Proyectos/ia_dev/global/CLAUDE.md", pointsIntoIaDev: true };
  assert.equal(actionOf(planSetup(input({ states: states({ [RULES]: link }) })), RULES)?.backup, undefined, "instalar.sh links are not copied");
});

test("replaces a link created by instalar.sh without touching its target", () => {
  const link: DestState = { kind: "symlink", target: "/home/ana/Proyectos/ia_dev/global/CLAUDE.md", pointsIntoIaDev: true };
  const operation = actionOf(planSetup(input({ states: states({ [RULES]: link }) })), RULES);
  assert.equal(operation?.action, "reemplazar");
  assert.equal(operation?.reason, "instalar.sh link");
});

test("unlinks a folder linked by instalar.sh and creates the files below it", () => {
  const ancestor = { path: "/home/ana/.agents/skills/revisar-cambio", target: "/home/ana/Proyectos/ia_dev/skills/revisar-cambio" };
  const plan = planSetup(input({ states: states({ [SKILL]: { kind: "file", sha: shaOf(SKILL), linkedAncestor: ancestor } }) }));
  assert.deepEqual(plan.operations[0], { dest: ancestor.path, owners: ["codex"], action: "desenlazar", reason: "instalar.sh link" });
  assert.equal(actionOf(plan, SKILL)?.action, "crear");
});

test("blocks the whole agent when a destination is a link that is not pauta-dev's or a folder", () => {
  const cases: DestState[] = [
    { kind: "symlink", target: "/otra/cosa", pointsIntoIaDev: false },
    { kind: "other" },
  ];
  for (const state of cases) {
    const plan = planSetup(input({ states: states({ [RULES]: state }) }));
    assert.deepEqual(plan.blocked.map((entry) => entry.owner), ["codex"]);
    assert.deepEqual(plan.operations, [], "no file of a blocked agent is written");
    assert.equal(plan.manifest.secciones.codex, undefined);
  }
});

test("a blocked agent does not stop the others, and shared files stay for them", () => {
  const plan = planSetup(input({ ids: ["codex", "otro-agents"], states: states({ [RULES]: { kind: "other" } }) }));
  assert.deepEqual(plan.blocked.map((entry) => entry.owner), ["codex"]);
  assert.deepEqual(actionOf(plan, SKILL)?.owners, ["otro-agents"]);
  assert.equal(actionOf(plan, "/home/ana/.otro/AGENTS.md")?.action, "crear");
});

test("removes an unedited file that no longer comes, and keeps an edited one with a warning", () => {
  const gone = "/home/ana/.agents/skills/vieja/SKILL.md";
  const edited = "/home/ana/.agents/skills/vieja/notas.md";
  const sha = sha256(bytes("vieja"));
  const previous: Manifest = { secciones: { codex: { version: "0.1.0", perfil: "personal", archivos: { [gone]: sha, [edited]: sha } } } };
  const plan = planSetup(input({ previous, states: states({ [gone]: { kind: "file", sha }, [edited]: USER_FILE }) }));
  assert.equal(actionOf(plan, gone)?.action, "quitar");
  assert.equal(actionOf(plan, edited)?.action, "conservar");
  assert.equal(plan.warnings.length, 1);
});

test("changing from personal to base removes what base does not install", () => {
  const previous: Manifest = {
    secciones: { codex: { version: "0.2.0", perfil: "personal", archivos: { [RULES]: shaOf(RULES), [SKILL]: shaOf(SKILL) } } },
  };
  const base = { ...ONLY_SKILL, nombre: "base", reglas: null };
  const plan = planSetup(input({ profile: base, previous, states: states({ [RULES]: { kind: "file", sha: shaOf(RULES) }, [SKILL]: { kind: "file", sha: shaOf(SKILL) } }) }));
  assert.equal(actionOf(plan, RULES)?.action, "quitar");
  assert.equal(actionOf(plan, SKILL)?.action, "igual");
  assert.equal(plan.manifest.secciones.codex?.perfil, "base");
});

test("never removes a file another agent outside this run still has", () => {
  const sha = shaOf(SKILL);
  const previous: Manifest = {
    secciones: {
      codex: { version: "0.1.0", perfil: "personal", archivos: { [SKILL]: sha } },
      "otro-agents": { version: "0.1.0", perfil: "personal", archivos: { [SKILL]: sha } },
    },
  };
  const plan = planSetup(input({ profile: { ...ONLY_SKILL, skills: [] }, previous, states: states({ [SKILL]: { kind: "file", sha } }) }));
  assert.equal(actionOf(plan, SKILL), undefined);
});

test("warns when a noticed path exists", () => {
  const plan = planSetup(input({ states: states({ "/home/ana/.codex/AGENTS.override.md": USER_FILE }) }));
  assert.deepEqual(plan.warnings, ["Codex: AGENTS.override.md tapa a AGENTS.md."]);
  assert.deepEqual(planSetup(input()).warnings, []);
});

test("the plan says whether the manifest changes, so a new version with the same files is still recorded", () => {
  const installed = states({ [RULES]: { kind: "file", sha: shaOf(RULES) }, [SKILL]: { kind: "file", sha: shaOf(SKILL) } });
  const first = planSetup(input());
  assert.equal(first.manifestChanged, true);
  assert.equal(planSetup(input({ previous: first.manifest, states: installed })).manifestChanged, false);
  const reordered: Manifest = { secciones: Object.fromEntries(Object.entries(first.manifest.secciones).reverse()) };
  assert.equal(planSetup(input({ previous: reordered, states: installed })).manifestChanged, false, "key order does not count");
  const older: Manifest = structuredClone(first.manifest);
  older.secciones.codex!.version = "0.1.0";
  assert.equal(planSetup(input({ previous: older })).manifestChanged, true);
});

test("the next manifest records this run's owners and keeps the others", () => {
  const other = { version: "0.1.0", perfil: "personal", archivos: { "/home/ana/.otro/AGENTS.md": "abc" } };
  const plan = planSetup(input({ previous: { secciones: { "otro-agents": other } } }));
  assert.deepEqual(plan.manifest.secciones["otro-agents"], other);
  assert.deepEqual(plan.manifest.secciones.codex, {
    version: "0.2.0",
    perfil: "personal",
    archivos: { [RULES]: shaOf(RULES), [SKILL]: shaOf(SKILL) },
    directorio: `${HOME}/.codex`,
    comun: `${HOME}/.claude`,
  });
});

test("sections of other folders are kept as they are, and their files are never removed", () => {
  const work = `${HOME}/.claude-work/skills/vieja/SKILL.md`;
  const sha = sha256(bytes("vieja"));
  const other: ManifestSection = { version: "0.1.0", perfil: "personal", archivos: { [work]: sha }, directorio: `${HOME}/.claude-work`, comun: `${HOME}/.claude-work` };
  const previous: Manifest = { secciones: { "claude-code@/home/ana/.claude-work": other } };
  const plan = planSetup(input({ previous, states: states({ [work]: { kind: "file", sha } }) }));
  assert.equal(actionOf(plan, work), undefined);
  assert.deepEqual(plan.manifest.secciones["claude-code@/home/ana/.claude-work"], other);
  assert.deepEqual(plan.sharedUpdates, []);
});

test("a disk file is a previous version when any section recorded its sha, not only the first one", () => {
  const old = sha256(bytes("versión 0.1.0"));
  const previous: Manifest = {
    secciones: {
      "otro-agents": { version: "0.1.0", perfil: "personal", archivos: { [RULES]: sha256(bytes("otra")) } },
      codex: { version: "0.1.0", perfil: "personal", archivos: { [RULES]: old } },
    },
  };
  const operation = actionOf(planSetup(input({ previous, states: states({ [RULES]: { kind: "file", sha: old } }) })), RULES);
  assert.equal(operation?.action, "reemplazar");
  assert.equal(operation?.reason, "previous pauta-dev version");
});

test("a shared file written by another folder's installation moves the other section's sha and warns once", () => {
  const cliente = "codex@/home/ana/.codex-cliente";
  const previous: Manifest = {
    secciones: {
      codex: { version: "0.1.0", perfil: "personal", archivos: { [SKILL]: "sha-anterior" }, directorio: `${HOME}/.codex`, comun: `${HOME}/.claude` },
    },
  };
  const installations = [
    { owner: "codex", key: cliente, directorio: `${HOME}/.codex-cliente`, comun: `${HOME}/.claude` },
    { owner: SHARED_OWNER, key: SHARED_OWNER, directorio: `${HOME}/.claude`, comun: `${HOME}/.claude` },
  ];
  const plan = planSetup(input({ installations, previous, states: states({ [SKILL]: { kind: "file", sha: "sha-anterior" } }) }));
  assert.equal(actionOf(plan, SKILL)?.action, "reemplazar");
  assert.equal(plan.manifest.secciones[cliente]?.archivos[SKILL], shaOf(SKILL));
  assert.equal(plan.manifest.secciones.codex?.archivos[SKILL], shaOf(SKILL));
  assert.deepEqual(plan.sharedUpdates, [{ key: "codex", dest: SKILL, previousSha: "sha-anterior", sha: shaOf(SKILL) }]);
  assert.deepEqual(plan.warnings, [`These files are also part of the installation in ${HOME}/.codex and will change there too: ${SKILL}`]);
});

test("a shared file that is unchanged or blocked updates nothing and warns nothing", () => {
  const previous: Manifest = { secciones: { codex: { version: "0.1.0", perfil: "personal", archivos: { [SKILL]: shaOf(SKILL) } } } };
  const same = planSetup(input({
    installations: [{ owner: "codex", key: "codex@/home/ana/.codex-cliente", directorio: `${HOME}/.codex-cliente`, comun: `${HOME}/.claude` }],
    previous,
    states: states({ [SKILL]: { kind: "file", sha: shaOf(SKILL) } }),
  }));
  assert.deepEqual(same.sharedUpdates, []);
  assert.deepEqual(same.warnings, []);
  const blocked = planSetup(input({
    installations: [{ owner: "codex", key: "codex@/home/ana/.codex-cliente", directorio: `${HOME}/.codex-cliente`, comun: `${HOME}/.claude` }],
    previous,
    states: states({ [RULES]: { kind: "other" } }),
  }));
  assert.deepEqual(blocked.sharedUpdates, []);
  assert.deepEqual(blocked.warnings, []);
});
