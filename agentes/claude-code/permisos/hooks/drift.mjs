// SessionStart hook installed by `pauta-dev setup` in Claude Code: when the git clone the rules were installed from has
// moved after the last `pauta-dev setup`, it shows the owner one line. It reads the manifest and runs only
// `git cat-file -e` and `git rev-list` on the recorded folder, with no shell. Git runs with the clone's fsmonitor,
// hooks, ssh command and protocols switched off and without lazy fetching, and it does not trust a clone of another
// owner; the clone's other settings are still read, so the manifest (a file of the user) is trusted for the folder.
// Anything missing or failing ends in silence with exit code 0: it never blocks or delays a session.
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SAFE_CONFIG = ["--no-lazy-fetch", "-c", "core.fsmonitor=false", "-c", "core.hooksPath=/dev/null", "-c", "core.sshCommand=false", "-c", "protocol.allow=never"];

function git(cwd, args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));
  return execFileSync("git", [...SAFE_CONFIG, ...args], { cwd, env, encoding: "utf8", timeout: 2000, stdio: ["ignore", "pipe", "ignore"] }).trim();
}

const real = (path) => {
  try {
    return realpathSync(path);
  } catch {
    return resolve(path);
  }
};

function message() {
  // This file lives in <configuration folder>/skills/pauta-dev-permisos/hooks/.
  const folder = real(resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", ".."));
  const manifest = JSON.parse(readFileSync(join(homedir(), ".ia_dev", "manifiesto.json"), "utf8"));
  const section = Object.values(manifest.secciones ?? {}).find(
    (candidate) => typeof candidate?.directorio === "string" && real(candidate.directorio) === folder,
  );
  const origin = section?.origen;
  if (typeof origin?.commit !== "string" || typeof origin?.ruta !== "string" || !/^[0-9a-f]{12}$/.test(origin.commit)) return null;
  git(origin.ruta, ["cat-file", "-e", `${origin.commit}^{commit}`]);
  const ahead = git(origin.ruta, ["rev-list", "--count", `${origin.commit}..HEAD`]);
  if (!/^\d+$/.test(ahead) || Number(ahead) === 0) return null;
  const count = Number(ahead);
  return `pauta-dev: las reglas instaladas son del commit ${origin.commit.slice(0, 12)} y el clon lleva ${count} ${count === 1 ? "commit" : "commits"} más. Corre \`pauta-dev setup\` para actualizarlas.`;
}

try {
  const text = message();
  if (text) process.stdout.write(`${JSON.stringify({ systemMessage: text })}\n`);
} catch {
  // Silence on any failure.
}
