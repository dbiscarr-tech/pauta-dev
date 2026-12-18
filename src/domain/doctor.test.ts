import { strict as assert } from "node:assert";
import { test } from "node:test";
import { classifyFile, diagnose } from "./doctor.ts";
import type { DestState, Manifest } from "./plan.ts";

const file = (sha: string): DestState => ({ kind: "file", sha });
const manifest: Manifest = {
  secciones: { codex: { version: "0.2.0", perfil: "personal", archivos: { "/h/a": "A", "/h/b": "B", "/h/c": "C", "/h/d": "D" } } },
};
const forOwner = (files: Record<string, string>) => new Map([["codex", new Map(Object.entries(files))]]);
const statuses = (input: Parameters<typeof diagnose>[0]) => diagnose(input).owners[0]!.files.map((entry) => entry.status);

test("classifies a file as up to date, missing, edited or outdated", () => {
  assert.equal(classifyFile("A", file("A"), "A"), "up-to-date");
  assert.equal(classifyFile("A", undefined, "A"), "missing");
  assert.equal(classifyFile("A", { kind: "missing" }, "A"), "missing");
  assert.equal(classifyFile("A", file("X"), "A"), "edited");
  assert.equal(classifyFile("A", file("X"), "Z"), "edited");
  assert.equal(classifyFile("A", { kind: "other" }, "A"), "edited");
  assert.equal(classifyFile("A", file("A"), "Z"), "outdated");
  assert.equal(classifyFile("A", file("A"), undefined), "up-to-date");
});

test("a diagnosis lists the status of every registered file and asks for attention when any is not up to date", () => {
  const states = new Map<string, DestState>([
    ["/h/a", file("A")],
    ["/h/b", { kind: "missing" }],
    ["/h/c", file("changed")],
    ["/h/d", file("D")],
  ]);
  const desired = forOwner({ "/h/a": "A", "/h/b": "B", "/h/c": "C", "/h/d": "D2" });
  const diagnosis = diagnose({ manifest, states, desired });
  assert.equal(diagnosis.installed, true);
  assert.equal(diagnosis.needsAttention, true);
  assert.deepEqual(statuses({ manifest, states, desired }), ["up-to-date", "missing", "edited", "outdated"]);
});

test("a diagnosis with everything up to date needs no attention", () => {
  const states = new Map<string, DestState>(["a", "b", "c", "d"].map((name) => [`/h/${name}`, file(name.toUpperCase())]));
  const diagnosis = diagnose({ manifest, states, desired: forOwner({ "/h/a": "A", "/h/b": "B", "/h/c": "C", "/h/d": "D" }) });
  assert.equal(diagnosis.needsAttention, false);
});

test("without a manifest nothing is installed and it needs attention", () => {
  const diagnosis = diagnose({ manifest: null, states: new Map(), desired: new Map() });
  assert.deepEqual(diagnosis, { installed: false, owners: [], needsAttention: true });
});

test("files the package would install and the manifest lacks are new; files it no longer installs are removed", () => {
  const states = new Map<string, DestState>(["a", "b", "c", "d"].map((name) => [`/h/${name}`, file(name.toUpperCase())]));
  const desired = forOwner({ "/h/a": "A", "/h/b": "B", "/h/c": "C", "/h/d": "D", "/h/e": "E" });
  const added = diagnose({ manifest, states, desired });
  assert.deepEqual(added.owners[0]!.added, ["/h/e"]);
  assert.deepEqual(added.owners[0]!.removed, []);
  assert.equal(added.needsAttention, true);
  const removed = diagnose({ manifest, states, desired: forOwner({ "/h/a": "A", "/h/b": "B", "/h/c": "C" }) });
  assert.deepEqual(removed.owners[0]!.removed, ["/h/d"]);
  assert.deepEqual(removed.owners[0]!.added, []);
  assert.equal(removed.needsAttention, true);
  assert.deepEqual(statuses({ manifest, states, desired: forOwner({ "/h/a": "A", "/h/b": "B", "/h/c": "C" }) }), ["up-to-date", "up-to-date", "up-to-date"]);
});

test("a file the package dropped is reported once as removed, whether intact, deleted or edited", () => {
  const desired = forOwner({ "/h/a": "A", "/h/b": "B", "/h/c": "C" });
  const base = (d: DestState): Map<string, DestState> =>
    new Map<string, DestState>([["/h/a", file("A")], ["/h/b", file("B")], ["/h/c", file("C")], ["/h/d", d]]);
  for (const state of [file("D"), { kind: "missing" } as DestState, file("EDITED")]) {
    const owner = diagnose({ manifest, states: base(state), desired }).owners[0]!;
    assert.deepEqual(owner.removed, ["/h/d"]);
    assert.deepEqual(owner.files.map((entry) => entry.dest), ["/h/a", "/h/b", "/h/c"]);
    assert.ok(owner.files.every((entry) => entry.status === "up-to-date"));
  }
});

test("each section is compared with its own wanted files, so a shared file is reported once", () => {
  const two: Manifest = {
    secciones: {
      codex: { version: "0.2.0", perfil: "personal", archivos: { "/h/a": "A" } },
      comun: { version: "0.2.0", perfil: "personal", archivos: { "/h/s": "S" } },
    },
  };
  const states = new Map<string, DestState>([["/h/a", file("A")], ["/h/s", file("S")]]);
  const desired = new Map([["codex", new Map([["/h/a", "A"]])], ["comun", new Map([["/h/s", "S"], ["/h/t", "T"]])]]);
  const diagnosis = diagnose({ manifest: two, states, desired });
  assert.deepEqual(diagnosis.owners.map((owner) => owner.added), [[], ["/h/t"]]);
});

test("a section whose folder is gone lists no files, needs attention and keeps the key as written in the file", () => {
  const folders: Manifest = {
    secciones: { "codex@/h/work": { version: "0.2.0", perfil: "personal", directorio: "/h/work", archivos: { "/h/work/a": "A" } } },
  };
  const gone = new Map([["codex@/h/work", "codex"]]);
  const diagnosis = diagnose({ manifest: folders, states: new Map(), desired: new Map(), gone });
  const [owner] = diagnosis.owners;
  assert.equal(owner!.gone, "codex");
  assert.equal(owner!.owner, "codex");
  assert.equal(owner!.key, "codex@/h/work");
  assert.equal(owner!.directorio, "/h/work");
  assert.deepEqual(owner!.files, []);
  assert.equal(diagnosis.needsAttention, true);
});

test("a section without files is never reported as gone", () => {
  const empty: Manifest = { secciones: { codex: { version: "0.2.0", perfil: "personal", directorio: "/h/x", archivos: {} } } };
  const diagnosis = diagnose({ manifest: empty, states: new Map(), desired: new Map(), gone: new Map() });
  assert.equal(diagnosis.owners[0]!.gone, undefined);
  assert.equal(diagnosis.needsAttention, false);
});
