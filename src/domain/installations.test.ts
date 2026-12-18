import { deepStrictEqual, strict as assert } from "node:assert";
import { test } from "node:test";
import { loadAdapters } from "../infrastructure/package.ts";
import type { Manifest, ManifestSection } from "./plan.ts";
import { defaultDir, normalizeManifest, ownerOf, sectionKey } from "./installations.ts";

const HOME = "/home/u";
const adapters = loadAdapters();

function section(archivos: Record<string, string>, extra: Partial<ManifestSection> = {}): ManifestSection {
  return { version: "1", perfil: "personal", archivos, ...extra };
}

test("the default folder keeps the plain key and another folder gets an @", () => {
  assert.equal(defaultDir("claude-code", adapters, HOME), "/home/u/.claude");
  assert.equal(defaultDir("comun", adapters, HOME), "/home/u/.claude");
  assert.equal(sectionKey("claude-code", "/home/u/.claude", adapters, HOME), "claude-code");
  assert.equal(sectionKey("claude-code", "/home/u/.claude-work", adapters, HOME), "claude-code@/home/u/.claude-work");
  assert.equal(ownerOf("claude-code@/home/u/.claude-work"), "claude-code");
  assert.equal(ownerOf("comun"), "comun");
});

test("a legacy agent section in another folder is rekeyed", () => {
  const manifest: Manifest = {
    secciones: {
      "claude-code": section({
        "/home/u/.claude-work/CLAUDE.md": "a",
        "/home/u/.claude-work/skills/x/tool.md": "b",
      }),
    },
  };
  const result = normalizeManifest(manifest, adapters, HOME);
  assert.deepStrictEqual(Object.keys(result.secciones), ["claude-code@/home/u/.claude-work"]);
  const normalized = result.secciones["claude-code@/home/u/.claude-work"];
  assert.equal(normalized?.directorio, "/home/u/.claude-work");
  assert.equal(normalized?.comun, "/home/u/.claude");
});

test("a deeper CLAUDE.md does not confuse the deduction", () => {
  const manifest: Manifest = {
    secciones: {
      "claude-code": section({
        "/home/u/.claude-work/skills/s/CLAUDE.md": "a",
        "/home/u/.claude-work/CLAUDE.md": "b",
      }),
    },
  };
  const result = normalizeManifest(manifest, adapters, HOME);
  assert.equal(result.secciones["claude-code@/home/u/.claude-work"]?.directorio, "/home/u/.claude-work");
});

test("a legacy section without a rules file falls back to the default folder", () => {
  const manifest: Manifest = { secciones: { "claude-code": section({ "/home/u/.foo/skills/a.md": "a" }) } };
  const result = normalizeManifest(manifest, adapters, HOME);
  assert.equal(result.secciones["claude-code"]?.directorio, "/home/u/.claude");
});

test("a legacy comun section takes its folder from its standards or products path", () => {
  const manifest: Manifest = {
    secciones: {
      comun: section({ "/home/u/.claude-work/standards/a.md": "s", "/home/u/.claude-work/products/b.md": "p" }),
      "claude-code": section({ "/home/u/.claude/CLAUDE.md": "c" }),
    },
  };
  const result = normalizeManifest(manifest, adapters, HOME);
  const comun = result.secciones["comun@/home/u/.claude-work"];
  assert.equal(comun?.directorio, "/home/u/.claude-work");
  assert.equal(comun?.comun, "/home/u/.claude-work");
  assert.equal(result.secciones["claude-code"]?.comun, "/home/u/.claude-work");
});

test("on a key collision the legacy section wins", () => {
  const manifest: Manifest = {
    secciones: {
      "claude-code": section({ "/home/u/.claude/CLAUDE.md": "old" }, { version: "1" }),
      "claude-code@/home/u/.claude": section({ "/home/u/.claude/CLAUDE.md": "new" }, {
        version: "2",
        directorio: "/home/u/.claude",
        comun: "/home/u/.claude",
      }),
    },
  };
  const result = normalizeManifest(manifest, adapters, HOME);
  assert.equal(result.secciones["claude-code"]?.version, "1");
  assert.equal(result.secciones["claude-code"]?.archivos["/home/u/.claude/CLAUDE.md"], "old");
});

test("an already normalized manifest is unchanged", () => {
  const manifest: Manifest = {
    secciones: {
      "claude-code": section({ "/home/u/.claude/CLAUDE.md": "a" }, { directorio: "/home/u/.claude", comun: "/home/u/.claude" }),
      "claude-code@/home/u/.claude-work": section({ "/home/u/.claude-work/CLAUDE.md": "b" }, {
        directorio: "/home/u/.claude-work",
        comun: "/home/u/.claude",
      }),
    },
  };
  deepStrictEqual(normalizeManifest(manifest, adapters, HOME), manifest);
});

test("the input manifest is not mutated", () => {
  const manifest: Manifest = {
    secciones: {
      comun: section({ "/home/u/.claude-work/standards/a.md": "s" }),
      "claude-code": section({ "/home/u/.claude-work/CLAUDE.md": "c" }),
    },
  };
  const before = structuredClone(manifest);
  const result = normalizeManifest(manifest, adapters, HOME);
  deepStrictEqual(manifest, before);
  assert.notEqual(result, manifest);
});

test("a section of an unknown owner is kept under its key", () => {
  const unknown = section({ "/home/u/.otro/x.md": "x" });
  const result = normalizeManifest({ secciones: { otro: unknown } }, adapters, HOME);
  deepStrictEqual(result.secciones.otro, unknown);
});
