// RQ-029: runs the hook that `ia_dev setup` installs in Claude Code, as Claude Code does (JSON on stdin).
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const plugin = new URL("../agentes/claude-code/permisos/", import.meta.url);
const guard = fileURLToPath(new URL("hooks/guard.mjs", plugin));

const run = (input: string) => spawnSync(process.execPath, [guard], { input, encoding: "utf8" });

function decision(command: string, cwd?: string): string {
  const result = run(JSON.stringify({ tool_name: "Bash", tool_input: { command }, ...(cwd ? { cwd } : {}) }));
  assert.equal(result.status, 0, result.stderr);
  if (result.stdout === "") return "none";
  const output = JSON.parse(result.stdout) as { hookSpecificOutput: { permissionDecision: string } };
  return output.hookSpecificOutput.permissionDecision;
}

const CASES: Record<string, string[]> = {
  ask: [
    "git push origin main",
    "git -C ../otro push",
    "git push origin",
    "git push origin HEAD",
    "git -C ../otro push -q origin HEAD:feat/x",
    "git commit -m \"$(cat <<'EOF'\nx\nEOF\n)\" && git push origin feat/x 2>&1",
    "git commit -m x && git push origin feat/x",
    "git add -A; git push origin feat/x",
    "git add -A || git push origin feat/x",
    "git add -A && git push origin feat/x && git status",
    "git push origin feat/x && git status",
    "git commit -m x && git add -A && git push origin feat/x && git push origin fix/y && git push origin feat/z",
    "git commit -m \"a $(id)\" && git push origin feat/x",
    "git commit -m \"a `id`\" && git push origin feat/x",
    "git commit -m \"a $HOME\" && git push origin feat/x",
    "git commit -m \"a\nb\" && git push origin feat/x",
    "git commit --amend -m x && git push origin feat/x",
    "git commit -am x && git push origin feat/x",
    "git commit -m x > log && git push origin feat/x",
    "git commit -m x | tee log && git push origin feat/x",
    "git commit -m x <<EOF\nx\nEOF\n && git push origin feat/x",
    "git remote add o x && git push origin feat/x",
    "git add -A && git commit -m x && git push origin feat/x:main",
    "git add -A && git commit -m x && git push origin feat/x main",
    "git add -A && git commit -m x && git push otro feat/x",
    "git add -A && git commit -m x && git push",
    "cd \"$HOME\" && git push origin feat/x",
    "cd $(pwd) && git push origin feat/x",
    "cd /tmp/x y && git push origin feat/x",
    "cd /tmp/x && rm x && git push origin feat/x",
    "cd /tmp/x && git push origin feat/x &",
    "git push origin feat/x && git add -A",
    "npm install zod",
    "npm i zod",
    "npm add zod",
    "npm install --save-dev zod",
    "npm i -D zod typescript",
    "npm install -g cowsay",
    "npm install zod@latest",
    "npm install ./otro-paquete",
    "npm --prefix web install zod",
    "npm install --workspace web zod",
    "pnpm add zod",
    "pnpm install zod",
    "pnpm add -D zod",
    "pnpm add -w zod",
    "pnpm -w add zod",
    "yarn add zod",
    "yarn add -D zod",
    "bun add zod",
    "cd web && npm install zod",
    "sudo npm install -g zod",
    "env X=1 npm install zod",
    "echo \"$(npm install zod)\"",
    "npm install zod && npm test",
    "npx cowsay hola",
    "npx --yes cowsay hola",
    "npx -y create-next-app",
    "pnpm dlx cowsay hola",
    "yarn dlx cowsay hola",
    "npm exec cowsay",
    "npm x -- cowsay",
    "bunx cowsay",
    "npx -p typescript tsc",
    "npx --package=typescript tsc",
    "npx -c \"cowsay hola\"",
    "yarn global add zod",
    "npx ../x/.bin/tsc",
    "git push origin feat/x | tail -1",
    "git push origin feat/x\ngit status",
    "git push origin feat/x > log",
    "git push origin feat/x > >(tee log) main",
    "git push origin feat/x 2> >(cat) :main",
    "git push origin feat/a$'\\x3amain'",
    "git push origin \"feat/x\"",
    "find . -maxdepth 0 -exec git push origin \"feat/a$(echo :main)\" \\;",
    "git remote set-url origin https://example.com/x.git && git push origin feat/x",
    "GIT_DIR=/tmp/o/.git git push origin feat/x",
    "env git push origin feat/x",
    "git push origin v1:feat/x",
    "git push origin refs/tags/v1:feat/x",
    "git push origin feat/x -u",
    "git push origin feat/x -o:feat/y",
    "git push origin feat/x:main",
    "git push origin feat/x main",
    "git push origin feat/",
    "git push otro feat/x",
    "git push https://example.com/r.git feat/x",
    "git push origin :feat/x",
    "git push --delete origin feat/x",
    "git push origin -d feat/x",
    "git push --all origin",
    "git push --tags origin feat/x",
    "git push --no-verify origin feat/x",
    "git push origin feat/{a,main}",
    "git push origin feat/*",
    "git push origin feat/$rama",
    "git push origin $rama",
    "git push origin feat/a$(echo ' main')",
    "git push origin \"feat/a`echo`\"",
    "git push origin feat/a$((1))",
    "echo main | xargs git push origin feat/x",
    "git -c remote.origin.url=x push origin feat/x",
    "git --git-dir ../otro/.git push origin feat/x",
    "npm test && git push",
    "npm test; gh pr merge 1",
    "gh issue create --title x",
    "gh auth status",
    "gh pr",
    "gh -R o/r pr view 1",
    "gh constructor name",
    "echo x | xargs kill",
    "GIT_TRACE=1 git push",
    "timeout 30 git push",
    "/usr/bin/git push",
    "(cd sub && git push)",
    "if true; then pkill node; fi",
    "echo \"$(gh api user)\"",
    "git push \"$(cat <<'EOF'\ndon't run rm -rf here (yet)\nEOF\n)\"",
    "git push --follow-tags",
    "killall node",
    "env git push",
    "nohup git push",
    "nice -n 5 git push",
    "command git push",
    "cat <<A <<B\nx\nA\ny\nB\ngit push",
    "cat <<-EOF\n\tx\n\tEOF\ngit push",
    "cat <<< 'x'; git push",
    "diff <(git status) <(gh pr create)",
    "claude plugin disable pauta-dev-permisos@skills-dir",
    "claude plugin uninstall x",
    "((x=1<<2))\ngit push",
    "git push origin :rama",
    "find . -name x -exec kill {} ;",
    "((git status); gh pr close 1)",
    "gh pr view 1 && gh pr merge 1",
  ],
  deny: [
    "git push --force",
    "git push -f origin main",
    "git push --force origin feat/x",
    "git push origin +feat/x",
    "git push origin main --force-with-lease",
    "git -C ../otro push -uf origin x",
    "git commit -m x && git push -f",
    "git add -A && git commit -qm x && git push --force origin feat/x",
    "cd /tmp/x && git push origin +feat/x",
    "git add -A && git commit -qm x && git push -f origin feat/x",
    "rm -rf build",
    "rm -fr build",
    "rm -r -f build",
    "cd x\nrm -Rf build",
    "echo `rm -rf build`",
    "sudo rm --recursive --force build",
    "x=$(cat <<EOF\nfoo\nEOF); git push -f",
    "2>/dev/null rm -rf x",
    ">out git push -f",
    "git push 2>&1 -f",
    "git push &>log -f",
    "echo $'don\\'t'; rm -rf x",
    "cat <<EOF\n$(rm -rf x)\nEOF",
    "((x=1<<2))\ngit push --force origin main",
    "echo $((1<<2))\nrm -rf x",
    "let x=1<<2\nrm -rf x",
    "echo $(( $(rm -rf x) + 1 ))",
    "sudo -u root rm -rf x",
    "sudo -uroot rm -rf x",
    "xargs -I {} rm -rf {}",
    "timeout -s KILL 5 git push --force",
    "env -u FOO git push -f",
    "git push origin +main",
    "git -c user.name=x --no-pager push --force",
    "git push --mirror",
    "git push --force-w origin main",
    "rm --rec --forc x",
    "exec git push -f",
    "find . -exec rm -rf {} +",
  ],
  none: [
    "git status",
    "git commit -m x",
    "git push origin feat/RQ-035-x",
    "git push -u origin fix/algo",
    "git push --set-upstream origin feat/x fix/y",
    "git push -v --verbose --quiet origin feat/x",
    "git -C ../otro push -q origin feat/x 2>&1",
    "git push origin feat/x\n",
    "npm ci",
    "npm install",
    "npm install --no-audit",
    "npm i",
    "yarn install",
    "yarn",
    "pnpm install",
    "npm run check",
    "npm test",
    "npm view zod name version",
    "npm ls",
    "npm audit --omit=dev",
    "npm pack --dry-run",
    "git commit -m \"x\" && git push origin feat/x",
    "git add -A && git commit -qm \"feat(RQ-052): x\" && git push origin feat/RQ-052-x",
    "git add -A && git commit -q -m 'fix: y' && git push -u origin fix/y 2>&1",
    "git add src docs/a.md && git commit -m \"docs: z\" && git push origin feat/x",
    "git add . && git push origin feat/x",
    "git add --all && git commit -m \"x\" && git push origin feat/x",
    "git add -u && git push origin feat/x",
    "git add -A && git commit -qm \"x\" && cd /tmp/y && git push origin feat/x",
    "cd a && cd b && cd c && git push origin feat/x",
    "git commit -m 'a $HOME `id`' && git push origin feat/x",
    "git add -A &&\tgit commit -m \"x\"\t&&\tgit push origin feat/x\r",
    "git add -u && git commit -m x",
    "cd /Users/DiegoBiscar/Proyectos/pauta-dev && git push origin feat/x",
    "cd ~/Proyectos/pauta-dev && git add -A && git commit -qm \"x\" && git push origin feat/x",
    "cd ../x && git -C ../y push origin feat/x",
    "git -c user.name=x --no-pager commit",
    "git -c a=b status",
    "gh pr view 31 --json title",
    "gh pr checks",
    "gh issue list --state all",
    "gh run watch 1",
    "gh project item-list 14 --owner x",
    "gh label list && gh release view v1",
    "git log --grep 'git push'",
    "echo \"git push --force\"",
    "echo hola # rm -rf build",
    "cat <<EOF > notas.txt\nrm -rf build\nEOF",
    "rm -r build",
    "rm -f a.txt",
    "rm -- -rf",
    "ls 2>&1",
    "command -v gh >/dev/null && echo ok",
    "cat <<'EOF'\n$(rm -rf x)\nEOF",
    "echo hola > rm",
    "claude plugin list",
    "find . -name '*.tmp' -exec rm {} ;",
    "",
  ],
};

for (const [expected, commands] of Object.entries(CASES)) {
  test(`the hook answers ${expected}`, () => {
    for (const command of commands) assert.equal(decision(command), expected, JSON.stringify(command));
  });
}

test("the hook fails on input it cannot read, so Claude Code blocks the command", () => {
  assert.notEqual(run("no es json").status, 0);
});

test("the plugin runs that script on Bash and blocks when it fails", () => {
  const config = JSON.parse(readFileSync(new URL("hooks/hooks.json", plugin), "utf8")) as {
    hooks: { PreToolUse: Array<{ matcher: string; hooks: Array<{ type: string; command: string; args: string[]; onFailure: string }> }> };
  };
  const [entry] = config.hooks.PreToolUse;
  assert.equal(entry?.matcher, "Bash");
  assert.equal(entry?.hooks[0]?.type, "command");
  assert.equal(entry?.hooks[0]?.command, "node");
  assert.deepEqual(entry?.hooks[0]?.args, ["${CLAUDE_PLUGIN_ROOT}/hooks/guard.mjs"]);
  assert.equal(entry?.hooks[0]?.onFailure, "block");
});

test("the hook asks before running a package that is not installed, and not for what node_modules/.bin has", () => {
  const dir = mkdtempSync(join(tmpdir(), "guard-npx-"));
  try {
    mkdirSync(join(dir, "node_modules", ".bin"), { recursive: true });
    writeFileSync(join(dir, "node_modules", ".bin", "tsc"), "");
    for (const command of ["npx tsc", "npx tsc --noEmit", "npx --no-install tsc", "pnpm dlx tsc", "npm exec tsc", "npm exec -- tsc"]) {
      assert.equal(decision(command, dir), "none", command);
    }
    for (const command of ["npx eslint .", "npx tsc2", "npx ../tsc", "npx @scope/tsc", "npx tsc@next", "npx"]) {
      assert.equal(decision(command, dir), command === "npx" ? "none" : "ask", command);
    }
    assert.equal(decision("npx tsc"), "ask", "without a cwd it cannot tell, so it asks");
  } finally {
    rmSync(dir, { recursive: true });
  }
});
