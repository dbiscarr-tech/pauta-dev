import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const packageJson = JSON.parse(readFileSync(new URL("package.json", root), "utf8")) as {
  files: string[];
  bin: Record<string, string>;
  license: string;
  name: string;
  publishConfig?: unknown;
  repository: { url: string };
};
const release = readFileSync(new URL(".github/workflows/release.yml", root), "utf8");

test("every path published in package.json exists, except the build output", () => {
  for (const path of packageJson.files.filter((path) => path !== "dist")) {
    assert.ok(existsSync(new URL(path, root)), `${path} is listed in "files" but does not exist`);
  }
});

test("both commands, pauta-dev and its alias ia_dev, are built from src/cli.ts", () => {
  assert.deepEqual(packageJson.bin, { "pauta-dev": "dist/cli.js", ia_dev: "dist/cli.js" });
  assert.ok(existsSync(new URL("src/cli.ts", root)));
});

test("the package is MIT licensed and ships the license text", () => {
  assert.equal(packageJson.license, "MIT");
  assert.match(readFileSync(new URL("LICENSE", root), "utf8"), /^MIT License\n/);
  assert.ok(existsSync(new URL("SECURITY.md", root)));
});

test("the package is public on npm as pauta-dev, without a private registry", () => {
  assert.equal(packageJson.name, "pauta-dev");
  assert.equal(packageJson.publishConfig, undefined);
  assert.equal(packageJson.repository.url, "git+https://github.com/dbiscarr-tech/pauta-dev.git");
});

test("the release workflow publishes with trusted publishing and provenance, without stored tokens", () => {
  for (const required of ["id-token: write", "registry-url: https://registry.npmjs.org"]) {
    assert.ok(release.includes(required), `release.yml must contain "${required}"`);
  }
  for (const forbidden of ["GITHUB_TOKEN", "NODE_AUTH_TOKEN", "NPM_TOKEN", "packages: write", "secrets."]) {
    assert.ok(!release.includes(forbidden), `release.yml must not contain "${forbidden}"`);
  }
  // The publish command itself, not a comment, carries both flags.
  const lines = release.split("\n");
  const publish = lines.findIndex((line) => /^\s*run:\s+npm publish(?=.*\s--provenance(\s|$))(?=.*\s--access public(\s|$)).*$/.test(line));
  assert.notEqual(publish, -1, "release.yml needs a `run: npm publish` line with --provenance and --access public");
  const check = lines.findIndex((line) => /^\s*run:\s+npm run check\s*$/.test(line));
  assert.ok(check !== -1 && check < publish, "npm run check must run before npm publish");
  // An npm version cannot be published twice: the SBOM and the GitHub Release come first so a failure there leaves npm untouched.
  const sbom = lines.findIndex((line) => /^\s*run:\s+npm sbom\b/.test(line));
  const ghRelease = lines.findIndex((line) => /^\s*run:\s+.*gh release create\b/.test(line));
  assert.ok(sbom !== -1 && ghRelease !== -1 && sbom < ghRelease && ghRelease < publish, "the SBOM and the GitHub Release must come before npm publish");
});

test("the public package ships the subagent definitions and not the sales model", () => {
  assert.ok(!packageJson.files.includes("products"));
  type Pack = { files: { path: string }[] };
  const out = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: root, encoding: "utf8" })) as Pack[] | Record<string, Pack>;
  // Older npm prints an array, newer npm an object keyed by package name.
  const pack = Array.isArray(out) ? out[0] : Object.values(out)[0];
  const paths = pack!.files.map((file) => file.path);
  assert.ok(paths.length > 0);
  for (const name of ["pauta-revisor", "pauta-implementador"]) assert.ok(paths.includes(`agentes/claude-code/subagentes/${name}.md`), name);
  assert.deepEqual(paths.filter((path) => path.startsWith("products/")), []);
});
