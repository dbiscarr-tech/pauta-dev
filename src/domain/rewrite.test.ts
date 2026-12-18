import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isRewritable, rewriteSharedPaths } from "./rewrite.ts";

const TEXT = "Lee `~/.claude/standards/ui.md` y `~/.claude/products/saas.md`; tus reglas: `~/.claude/CLAUDE.md`.";

test("leaves the text untouched when the shared root is ~/.claude", () => {
  assert.equal(rewriteSharedPaths(TEXT, "~/.claude"), TEXT);
  assert.equal(rewriteSharedPaths(TEXT, "~/.claude/"), TEXT);
});

test("points standards and products at an alternate root", () => {
  assert.equal(
    rewriteSharedPaths(TEXT, "~/.claude-cliente"),
    "Lee `~/.claude-cliente/standards/ui.md` y `~/.claude-cliente/products/saas.md`; tus reglas: `~/.claude/CLAUDE.md`.",
  );
});

test("rewrites every occurrence, also bare folder references", () => {
  const text = "~/.claude/standards/ y ~/.claude/standards/README.md";
  assert.equal(rewriteSharedPaths(text, "/opt/ia"), "/opt/ia/standards/ y /opt/ia/standards/README.md");
});

test("only Markdown files are rewritten", () => {
  assert.equal(isRewritable("skills/x/SKILL.md"), true);
  assert.equal(isRewritable("skills/auditar-normas/sesiones.py"), false);
  assert.equal(isRewritable("agentes/opencode/opencode.jsonc"), false);
});
