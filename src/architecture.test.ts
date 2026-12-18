// ~/.claude/standards/architecture.md: the domain holds pure rules. It reads no disk, asks no questions and
// does not know the CLI, so planSetup can be tested without touching a home directory.
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const domain = new URL("domain/", import.meta.url);
const FORBIDDEN = [/^node:fs/, /^node:readline/, /^node:child_process/, /^node:process$/, /\/cli(\.ts)?$/, /infrastructure\//];
const IMPORT = /^\s*import\s[^"']*["']([^"']+)["']/gm;

test("the domain imports neither the disk, prompts, processes, the CLI nor the infrastructure", () => {
  const sources = readdirSync(domain).filter((file) => file.endsWith(".ts") && !file.includes(".test"));
  assert.ok(sources.length > 0);
  for (const file of sources) {
    const code = readFileSync(new URL(file, domain), "utf8");
    for (const [, specifier = ""] of code.matchAll(IMPORT)) {
      assert.ok(!FORBIDDEN.some((pattern) => pattern.test(specifier)), `src/domain/${file} imports ${specifier}`);
    }
    assert.doesNotMatch(code, /\bprocess\./, `src/domain/${file} reads the process`);
  }
});
