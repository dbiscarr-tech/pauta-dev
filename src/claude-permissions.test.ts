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

// The variable of autonomous mode is dropped: these tests may run inside such a session.
const environment = { ...process.env };
delete environment.PAUTA_AUTONOMO;
const run = (input: string) => spawnSync(process.execPath, [guard], { input, encoding: "utf8", env: environment });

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
    "npm --tag latest install evil-pkg",
    "npm --omit dev i evil-pkg",
    "npm --foo bar install evil-pkg",
    "yarn --mutex network add evil-pkg",
    "pnpm --reporter silent add evil-pkg",
    "pnpm --filter web add evil-pkg",
    "yarn workspace web add evil-pkg",
    "yarn workspaces foreach add evil-pkg",
    "npx --tag tsc evil-pkg",
    "npx --foo tsc evil-pkg",
    "pnpm dlx tsc",
    "yarn dlx eslint",
    "npm init vite",
    "npm create vite",
    "npm innit vite",
    "pnpm create vite",
    "yarn create vite",
    "bun create vite",
    "bun a evil-pkg",
    "npm instal evil-pkg",
    "npm insta evil-pkg",
    "npm isnt evil-pkg",
    "npm isnta evil-pkg",
    "npm isntal evil-pkg",
    "npm link evil-pkg",
    "cd /tmp && npx --prefix /tmp tsc",
    "npx --prefix /tmp tsc",
    "npm exec --prefix /tmp tsc",
    "corepack pnpm add evil",
    "corepack yarn add evil",
    "npm ci --ignore-scripts=false",
    "npm i --ignore-scripts=false",
    "npm ci --no-ignore-scripts",
    "npm_config_ignore_scripts=false npm ci",
    "npm config set ignore-scripts false",
    "pnpm install --ignore-scripts=false",
    "npx -p typescript tsc",
    "npx --package=typescript tsc",
    "npx -c \"cowsay hola\"",
    "yarn global add zod",
    "npx ../x/.bin/tsc",
    "$(echo git) push origin main",
    "G=git; $G push origin main",
    "$G push origin main",
    "`echo git` push origin main",
    "eval \"git push origin main\"",
    "eval git status",
    "echo main | xargs git push origin",
    "echo x | xargs gh pr merge",
    "echo x | xargs rm",
    "echo zod | xargs npm install",
    "bash -c \"git push origin main\"",
    "sh -c 'git status'",
    "zsh -c ls",
    "dash -c ls",
    "git -c alias.p=push p origin main",
    "git -c alias.st=status st",
    "X=push git --config-env=alias.p=X p --force",
    "GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=alias.p GIT_CONFIG_VALUE_0=push git p -f",
    "git -c include.path=/tmp/x status",
    "git -c includeIf.gitdir:/a.path=/tmp/x status",
    "npm pub",
    "npm publ",
    "npm publi",
    "npm unpublish zod",
    "npm deprecate zod",
    "git clean -fdx -e -n",
    "git clean -f --exclude -n",
    "git branch --delet --force x",
    "git branch --del --forc x",
    "echo \"git push -f\" | sh",
    "bash -s <<< \"git push -f\"",
    "bash <<EOF\ngit status\nEOF",
    "zsh",
    "git reset --hard",
    "git reset --hard HEAD~3",
    "git reset HEAD~1 --hard",
    "git clean -fdx",
    "git clean -f",
    "git clean -fd src",
    "git branch -D main",
    "git branch --delete --force feat/x",
    "git branch -Df feat/x",
    "cd x && git reset --hard",
    "npm publish",
    "npm publish --access public",
    "npm --prefix pkg publish",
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
    "git -c alias.x=y push --force origin main",
    "git -c alias.x=y push origin +main",
    "git -c alias.x=y push --mirror",
    "git -C . -c alias.x=y push --force origin main",
    "git --config-env=alias.x=Y push --force origin main",
    "GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=alias.p GIT_CONFIG_VALUE_0=push git push -f",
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
    "npm init",
    "npm init -y",
    "npm link",
    "npm --omit dev ci",
    "npm install --omit dev",
    "npm install --omit=dev",
    "npm install --include dev --tag next",
    "pnpm install --reporter append-only",
    "pnpm install --filter web",
    "npm ci --ignore-scripts",
    "npm ci --ignore-scripts=true",
    "npm_config_ignore_scripts=true npm ci",
    "corepack enable",
    "corepack prepare pnpm@latest --activate",
    "npm test -- --grep slow",
    "npm run build -- --watch",
    "$HOME/bin/foo",
    "$HOME/bin/foo --flag",
    "${CLAUDE_PLUGIN_ROOT}/x.sh a",
    "git clean -fdn -e x",
    "git clean -f -e n -n",
    "git branch --list",
    "git branch --delete feat/x",
    "npm view zod",
    "bash --version",
    "sh --help",
    "echo $HOME",
    "echo \"eval x\"",
    "ls | xargs echo",
    "echo a | xargs -n1 echo",
    "bash script.sh",
    "sh script.sh -c foo",
    "bash script.sh -lc x",
    "bash -n script.sh",
    "git reset HEAD file",
    "git reset --soft HEAD~1",
    "git reset",
    "git clean -n",
    "git clean -nfd",
    "git clean --dry-run",
    "git branch -d feat/x",
    "git branch",
    "git branch --list",
    "git branch -a",
    "git branch feat/new",
    "cat package.json | grep publish",
    "echo \"npm publish\"",
    "echo $(date)",
    "ls $(pwd)",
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
    for (const command of ["npx tsc", "npx tsc --noEmit", "npx --no-install tsc", "npm exec tsc", "npm exec -- tsc"]) {
      assert.equal(decision(command, dir), "none", command);
    }
    for (const command of ["pnpm dlx tsc", "yarn dlx tsc", "npx --prefix . tsc", "npx eslint .", "npx tsc2", "npx ../tsc", "npx @scope/tsc", "npx tsc@next", "npx"]) {
      assert.equal(decision(command, dir), command === "npx" ? "none" : "ask", command);
    }
    assert.equal(decision("npx tsc"), "ask", "without a cwd it cannot tell, so it asks");
  } finally {
    rmSync(dir, { recursive: true });
  }
});

// RQ-063: heredocs that the hook cannot be sure to read as the shell does.
const DOUBTFUL_HEREDOCS = [
  'cat <<E"F"\nx\nEF\necho a\nE',
  "cat <<E\\F\nx\nEF",
  "cat <<$'EOF'\nx\nEOF",
  "cat <<!\n'\n!\necho a\n: '",
  "cat <<EOF\nx",
  "cat <<EOF\n EOF\n'\nEOF\necho a\n: '",
  "cat <<EOF\nEOF \nEOF",
  "cat <<-EOF\n  EOF\nEOF",
  "cat <<EOF\n$(true) EOF\n'\nEOF\necho a\n: '",
  "cat <<EOF\nx\\\nEOF\n'\nEOF\necho a\n: '",
  "cat <<EOF\n\\\\$(true)\nEOF",
  "cat <<EOF\n$(\nEOF\n)\nEOF",
  "a[1<<2]=3\necho a\n2",
  ": ${u:-<<E}\necho a\nE",
  ": ${u:-'}'<<E}\necho a\nE",
  ": ${u:-;<<E}\necho a\nE",
  "let a <<E\n'\nE\necho a\n: '",
  "x=$(cat <<EOF)\ny\nEOF",
  "x=$(cat <<EOF\ny\n EOF)",
  "x=`cat <<'E'\na`\necho a\nE",
  "x=`echo $(cat <<E\na\nE\n)`",
  "x=$(cat <<'E'\nE)\n'\nE\n)\necho a\n# '",
  "x=$(cat <<'EOF'\nEOF ); echo a\nEOF\n)",
  "cat <(cat <<'EOF'\nEOFx); echo a\nEOF\n)",
  ': "${u:-" <<E "}"\necho a\nE',
  "cat <<'E' ${u:-\nE\n}\n'\nE\necho a\n# '",
  "cat ${u:- #} <<'E'\n'\nE\necho a\n# '",
  "cat <(true)# <<'E'\n'\nE\necho a\n# '",
  "cat <\\\n<'E'\n'\nE\necho a\n# '",
  "diff <(cat <<'EOF') b\necho a\nEOF",
  "done < <(cat <<'EOF')\necho a\nEOF",
  "tee >(cat <<'EOF')\necho a\nEOF",
  "cat =(cat <<'EOF')\necho a\nEOF",
  "f() { cat <(cat <<E); }\necho a\nE",
  "M=$(cat <<'EOF'\n1) uno\necho a\nEOF\n)",
  "M=$(cat <<'EOF'\n\"(\"\n:)\necho a\nEOF\n)",
  "x=\"$(echo $(cat <<'E'\n1) a\necho a\nE\n))\"",
  "cat <(cat <<'E'\nfoo )\necho a\nE\n)",
  "cat <<EOF $(true\n)\nx\nEOF",
];

const PLAIN_HEREDOCS = [
  "cat <<EOF\nx\nEOF",
  "cat <<'EOF' > notas.txt\nit's $(x) \\\nEOF",
  'cat << "END-OF.1"\nx\nEND-OF.1\necho a',
  "cat <<-EOF\n\tx\n\tEOF",
  "cat <<\\EOF\n$(x)\nEOF",
  "cat <<EOF\n$(date) and $((1+1)) and \\$(x)\nEOF",
  "git commit -m \"$(cat <<'EOF'\nfix: it's (done)\nEOF\n)\"",
  "x=$(cat <<EOF\ny\nEOF)",
  "[ -f x ] && { cat <<EOF\n${HOME}\nEOF\n}",
  "cat <<A <<B\nx\nA\ny\nB",
  'echo "${u:-"x"}"',
  "git commit -m \"$(cat <<'EOF'\n1) uno\n:)\nEOF\n)\"",
  "x=$(python3 - <<'PY'\nprint(\n  f(\")\")\n)\nPY\n)",
  "(cat <<'E'\n1) a\nE\n)",
  "cat <<'EOF'\nuse `code` and ${x\nEOF",
];

test("the hook asks about a heredoc it cannot read for sure, and not about a plain one", () => {
  for (const command of DOUBTFUL_HEREDOCS) assert.equal(decision(command), "ask", JSON.stringify(command));
  for (const command of PLAIN_HEREDOCS) assert.equal(decision(command), "none", JSON.stringify(command));
});

test("a doubtful heredoc does not soften a denial", () => {
  // A split "<<" before the program is marked without changing how the line is read.
  for (const command of ["<\\\n<E rm -rf x\nE", "<\\\n< f git push --force", "git <\\\n< f push -f"]) {
    assert.equal(decision(command), "deny", JSON.stringify(command));
  }
  assert.equal(decision("git push --force\ncat <<!\nx\n!"), "deny");
  assert.equal(decision("cat <<!\nx\n!\nrm -rf x"), "deny");
});

// RQ-064: substitutions and groupings that the hook cannot be sure to read as the shell does.
const DOUBTFUL_SUBSTITUTIONS = [
  "((echo a); (echo b))",
  "x=$((echo a); (echo b))",
  "echo `echo \\`echo b\\``",
  "echo \"`echo \\`echo b\\``\"",
  "echo `grep \"\\`\" f`",
  'echo "$(case x in x) echo b;; esac)"',
  "echo $(true; case x in x) echo b;; esac)",
  "cat <(if true; then case x in x) echo b;; esac; fi)",
  'echo "$(true ${u#)}; echo b)"',
  "cat <(echo ${u#)}; echo b)",
  "echo `true # x`; echo b",
  "echo \"`true # x`; echo b\"",
  "x=${line%% #*}; echo b",
  "x=${x:-a #1}; echo b",
  'x="${s//"\'"/}"; echo b',
  'x="${u:-" #"}"; echo b',
  "echo `echo $((\\`echo b\\`))`",
  'x=`echo "\\$(echo b)"`',
  'echo "$(function f { case x in x) echo b;; esac; }; f)"',
  'echo "$(time case x in x) echo b;; esac)"',
  'echo "$(repeat 1 case x in x) echo b;; esac)"',
  'echo "$(true; {case x in x) echo b;; esac})"',
  '((echo "("); echo b; (echo ")"))',
  "((echo \\(); echo b; (echo \\)))",
  "echo $(( $((echo a); (echo b)) ))",
  "echo `echo don't`; echo b",
  "echo `echo '`; echo b",
  "echo `echo $'`; echo b",
  "[[ $l =~ ^(#|$) ]] && true; echo b",
  "[[ $l =~ (^|[[:space:]])# ]]; echo b",
  'x="$(basename "${f%%"("*}")"; echo b',
];

const PLAIN_SUBSTITUTIONS = [
  "echo $((1+2))",
  "echo $(( (a+b) * (c-1) ))",
  "((x = (1+2)))",
  "(( (a) + (b) ))",
  "((i++)); echo $(date)",
  "echo `date` \"`pwd`\"",
  "echo $(echo $(date)) ${x:-$(date)}",
  'echo "$(basename "${f%.*}")" ${a[@]}',
  "case $x in a) echo b;; esac",
  "echo $(echo case)",
  "echo ${u#)}",
  "echo $(date) # `x`",
  "echo \\`x\\`",
  "x=${line%%#*}; echo ${#a} # c",
  "x=\"${line%% #*}\"",
  'echo "${u:-"x"}"',
  "echo `echo 'a b'`",
  "echo $(( $((1+1)) * 2 ))",
  "[[ -n $x ]] && echo b # c",
  'x="$(basename "$f")"; echo b',
];

test("the hook asks about a substitution it cannot read for sure, and not about a plain one", () => {
  for (const command of DOUBTFUL_SUBSTITUTIONS) assert.equal(decision(command), "ask", JSON.stringify(command));
  for (const command of PLAIN_SUBSTITUTIONS) assert.equal(decision(command), "none", JSON.stringify(command));
});

test("a doubtful substitution does not soften a denial", () => {
  assert.equal(decision("((git push --force); (echo b))\ngit push --force"), "deny");
  assert.equal(decision('echo "$(case x in x) git push --force;; esac)"; rm -rf x'), "deny");
});

// RQ-072: the routine `gh` writes of the method pass without a question, only as a literal line in the project folder.
const PROJECT = "/tmp/proyecto";
const ROUTINE = [
  'gh issue create --title "RQ-1: x" --label backlog --body-file /tmp/a/b.md',
  "gh issue create --title 'x y' --body 'z' 2>&1",
  "gh issue edit 120 --body-file ~/x.md",
  'gh pr create --base main --head docs/RQ-068-backlog --title "docs: x" --body-file /tmp/pr.md',
  "gh pr create --draft --title x --body y",
  'gh pr edit 121 --title "docs: x" --body-file /tmp/pr.md',
  "gh project item-add 14 --owner acme --url https://github.com/acme/repo/issues/120 --format json --jq .title",
  "gh project item-edit --project-id PVT_a --id PVTI_b --field-id PVTSSF_c --single-select-option-id 47fc9ee4",
];
const STILL_ASKS = [
  "gh issue create --repo acme/otro --title x --body y",
  "gh issue create -R acme/otro --title x --body y",
  "gh issue create --title x --body y --web",
  "gh issue create -t x -b y",
  "gh issue create --title x --assignee z",
  "gh issue create",
  "gh issue edit https://github.com/acme/otro/issues/1 --title x",
  "gh issue edit 1 2 --title x",
  "gh pr edit 1 --add-reviewer z",
  "gh pr edit 1 --base main",
  "gh pr edit 1 --add-label automerge",
  "gh pr edit 1 --remove-label x",
  "gh pr create --title x --body y --label automerge",
  "gh issue edit 1 --add-label automerge",
  "gh issue edit 1 --remove-label x",
  "gh pr create --head otro:docs/x --title x --body y",
  "gh pr create --head main --title x --body y",
  "gh project item-add 14 --owner acme --url https://github.com/otro/repo/issues/1",
  "gh project item-edit --id a --text secreto",
  'gh issue create --title "$(cat /etc/passwd)" --body y',
  'gh issue create --title "`id`" --body y',
  "gh issue create --title $HOME --body y",
  "gh issue create --title x --body *",
  "gh issue create --title x --body y > log",
  "gh issue create --title x --body y | cat",
  "gh issue create --title x --body y && git status",
  "gh issue create --title x --body y\ngit status",
  "gh issue create --title x --body-file - <<'EOF'\nx\nEOF",
  "cd /tmp/otro && gh issue create --title x --body y",
  "GH_REPO=acme/otro gh issue create --title x --body y",
  "env gh issue create --title x --body y",
  "gh pr merge 1",
  "gh pr close 1",
  "gh issue delete 1",
  "gh issue comment 1 --body x",
  "gh release create v1",
  "gh secret set X --body y",
  "gh api user",
];

function inSession(command: string, cwd: string, projectDir: string | undefined): string {
  const env = { ...process.env };
  delete env["CLAUDE_PROJECT_DIR"];
  if (projectDir !== undefined) env["CLAUDE_PROJECT_DIR"] = projectDir;
  const input = JSON.stringify({ tool_name: "Bash", tool_input: { command }, cwd });
  const result = spawnSync(process.execPath, [guard], { input, encoding: "utf8", env });
  assert.equal(result.status, 0, result.stderr);
  if (result.stdout === "") return "none";
  return (JSON.parse(result.stdout) as { hookSpecificOutput: { permissionDecision: string } }).hookSpecificOutput.permissionDecision;
}

test("the hook does not ask for the routine gh writes of the project", () => {
  for (const command of ROUTINE) assert.equal(inSession(command, PROJECT, PROJECT), "none", command);
});

test("any other form of those writes still asks", () => {
  for (const command of STILL_ASKS) assert.equal(inSession(command, PROJECT, PROJECT), "ask", command);
});

test("a long line that does not match is judged at once, so a denial is not lost to a timeout", () => {
  for (const [start, option] of [["gh pr create", "--draft"], ["gh pr create", "--title a"], ["gh issue create", "--label a"]]) {
    const command = `${start}${` ${option}`.repeat(60)} ; git push --force origin main`;
    const env = { ...process.env, CLAUDE_PROJECT_DIR: PROJECT };
    const input = JSON.stringify({ tool_name: "Bash", tool_input: { command }, cwd: PROJECT });
    const result = spawnSync(process.execPath, [guard], { input, encoding: "utf8", env, timeout: 5000 });
    assert.equal(result.status, 0, `${start} ${option}: no answer in time`);
    assert.match(result.stdout, /"deny"/);
  }
});

test("outside the project folder of the session they ask", () => {
  for (const command of ROUTINE) {
    assert.equal(inSession(command, `${PROJECT}/clon`, PROJECT), "ask", command);
    assert.equal(inSession(command, PROJECT, undefined), "ask", command);
  }
});

test("a docs/ branch is a work branch for the push", () => {
  assert.equal(decision("git push origin docs/RQ-068-backlog"), "none");
  assert.equal(decision("git push origin docs/x:main"), "ask");
  assert.equal(decision("git push --force origin docs/x"), "deny");
});

// RQ-071: autonomous mode, with a `gh` that answers what the test says.
const PROTECTED = { required_pull_request_reviews: {}, enforce_admins: { enabled: true }, allow_force_pushes: { enabled: false } };

function autonomously(command: string, pr: object | null = null, on = true, protection: object | null = PROTECTED): string {
  const folder = mkdtempSync(join(tmpdir(), "autonomous-"));
  try {
    writeFileSync(join(folder, "pr.json"), JSON.stringify(pr));
    if (protection) writeFileSync(join(folder, "api.json"), JSON.stringify(protection));
    const answer = 'f=pr.json\n[ "$1" = api ] && f=api.json\ncat "$(dirname "$0")/$f"\n';
    writeFileSync(join(folder, "gh"), pr ? `#!/bin/sh\n${answer}` : "#!/bin/sh\nexit 1\n", { mode: 0o755 });
    const result = spawnSync(process.execPath, [guard], {
      input: JSON.stringify({ tool_name: "Bash", tool_input: { command }, cwd: folder }),
      encoding: "utf8",
      env: { ...environment, PATH: `${folder}:${process.env.PATH}`, CLAUDE_PROJECT_DIR: folder, ...(on ? { PAUTA_AUTONOMO: "1" } : {}) },
    });
    assert.equal(result.status, 0, result.stderr);
    if (result.stdout === "") return "none";
    return (JSON.parse(result.stdout) as { hookSpecificOutput: { permissionDecision: string } }).hookSpecificOutput.permissionDecision;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const COMMIT = "a".repeat(40);
const MERGE_LINE = `gh pr merge 7 --merge --match-head-commit ${COMMIT}`;
const PASSING = {
  baseRefName: "integracion",
  headRefName: "feat/RQ-1-x",
  headRefOid: COMMIT,
  isCrossRepository: false,
  statusCheckRollup: [{ name: "check", status: "COMPLETED", conclusion: "SUCCESS" }, { context: "preview", state: "SUCCESS" }],
};

test("autonomous mode merges only a checked pull request to the integration branch", () => {
  assert.equal(autonomously(MERGE_LINE, PASSING), "none");
  const rejected: object[] = [
    { baseRefName: "main" },
    { headRefName: "docs/x" },
    { isCrossRepository: true },
    { headRefOid: "b".repeat(40) },
    { statusCheckRollup: [] },
    { statusCheckRollup: [{ context: "Vercel", state: "SUCCESS" }] },
    { statusCheckRollup: [{ name: "lint", status: "COMPLETED", conclusion: "SUCCESS" }] },
    { reviewDecision: "CHANGES_REQUESTED" },
    { reviewDecision: "", latestReviews: [{ state: "CHANGES_REQUESTED" }] },
    { statusCheckRollup: [{ status: "IN_PROGRESS", conclusion: "" }] },
    { statusCheckRollup: [{ status: "COMPLETED", conclusion: "FAILURE" }] },
    { statusCheckRollup: [{ state: "PENDING" }] },
  ];
  for (const change of rejected) assert.equal(autonomously(MERGE_LINE, { ...PASSING, ...change }), "deny", JSON.stringify(change));
  assert.equal(autonomously(MERGE_LINE, null), "deny", "unreadable pull request");
  for (const line of ["gh pr merge 7", `${MERGE_LINE} --admin`, `${MERGE_LINE} && echo x`, `cd /tmp && ${MERGE_LINE}`]) {
    assert.equal(autonomously(line, PASSING), "deny", line);
  }
});

test("autonomous mode denies what would ask and lets the integration branch be prepared", () => {
  for (const line of ["gh release create v1", "git push origin main", "git push origin integracion", "npm install zod", "git config remote.origin.push refs/heads/feat/x:refs/heads/main", "git config --add url.x.insteadOf y", "git remote set-url origin x", "git send-pack origin HEAD:main", "git config remote.origin.push refs/heads/feat/x:refs/heads/main list", "git config --comment list remote.origin.push x", "git subtree push --prefix=src origin main", "git config core.sshCommand x", "git config alias.p$(printf ' push')", "git $(echo config) alias.p push", "git con$(echo fig) alias.p push", "c=config; git $c alias.p push", "git p origin HEAD:refs/heads/main", "git symbolic-ref refs/heads/feat/x refs/heads/main", "git config --get `id`"]) {
    assert.equal(autonomously(line), "deny", line);
  }
  assert.equal(autonomously("git push --force origin refs/remotes/origin/main:refs/heads/integracion"), "deny");
  for (const line of ["git config --get remote.origin.url", "git config remote.origin.url", "git config --global --list", "git config --show-origin push.default", "git -C ../otro config --get user.email", "git status", "git --version", "git log --oneline -3"]) {
    assert.equal(autonomously(line), "none", line);
  }
  assert.equal(autonomously("gh pr create --base main --head integracion --title x --body y"), "none");
  const full = "git push -u origin refs/heads/feat/x:refs/heads/feat/x";
  for (const line of [full, `git add -A && git commit -m "x" && ${full}`, `${full} refs/heads/fix/y:refs/heads/fix/y 2>&1`]) {
    assert.equal(autonomously(line), "none", line);
  }
  const short = ["git push origin feat/x", "git push origin refs/heads/feat/x:refs/heads/main", "git push origin refs/heads/feat/x:refs/heads/feat/xy"];
  for (const line of [...short, `${full} main`, `${full} && git status`, "git push origin refs/heads/main:refs/heads/main"]) {
    assert.equal(autonomously(line), "deny", line);
  }
  assert.equal(autonomously("git status"), "none");
});

test("without the variable nothing changes, and a command cannot set it", () => {
  assert.equal(autonomously(MERGE_LINE, PASSING, false), "ask");
  assert.equal(autonomously("git push origin refs/remotes/origin/main:refs/heads/integracion", null, false), "ask");
  const settings = `claude --settings '{"env":{"PAUTA_AUTONOMO":"1"}}' -p x`;
  const setting = ["PAUTA_AUTONOMO=1 claude -p x", "export PAUTA_AUTONOMO=1", "env PAUTA_AUTONOMO=1 claude", "PAUTA_AUTONOMO+=1 claude", "export PAUTA_AUTONOMO+=1", "launchctl setenv PAUTA_AUTONOMO 1", settings, "caffeinate -i env PAUTA_AUTONOMO=1 claude -p x", "tmux new -d -e PAUTA_AUTONOMO=1 claude", "printf -v PAUTA_AUTONOMO 1"];
  for (const line of setting) {
    assert.equal(autonomously(line, null, false), "ask", line);
    assert.equal(autonomously(line), "deny", line);
  }
});

test("setting the variable never softens a denial, and naming it is not setting it", () => {
  for (const line of ["PAUTA_AUTONOMO=1 git push --force origin main", "env PAUTA_AUTONOMO=1 git push --mirror origin", "PAUTA_AUTONOMO=1 rm -rf /x"]) {
    assert.equal(autonomously(line, null, false), "deny", line);
  }
  for (const line of ["grep -rn PAUTA_AUTONOMO= standards", "rg 'PAUTA_AUTONOMO=1' README.md"]) {
    assert.equal(autonomously(line, null, false), "none", line);
    assert.equal(autonomously(line), "none", line);
  }
});

test("autonomous mode prepares the integration branch only from the real main", () => {
  const folder = mkdtempSync(join(tmpdir(), "integration-"));
  const git = (...args: string[]) => assert.equal(spawnSync("git", ["-C", folder, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args]).status, 0, args.join(" "));
  const push = () => {
    const result = spawnSync(process.execPath, [guard], {
      input: JSON.stringify({ tool_input: { command: "git push origin refs/remotes/origin/main:refs/heads/integracion" }, cwd: folder }),
      encoding: "utf8",
      env: { ...environment, CLAUDE_PROJECT_DIR: folder, PAUTA_AUTONOMO: "1" },
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout === "" ? "none" : "deny";
  };
  try {
    assert.equal(spawnSync("git", ["init", "-q", "--bare", "-b", "main", join(folder, "remote.git")]).status, 0);
    git("init", "-q", "-b", "main");
    git("commit", "-q", "--allow-empty", "-m", "one");
    git("remote", "add", "origin", join(folder, "remote.git"));
    git("push", "-q", "origin", "main");
    // A branch whose name ends like main sorts before it.
    git("push", "-q", "origin", "main:refs/heads/feat/refs/heads/main");
    git("fetch", "-q", "origin");
    assert.equal(push(), "none");
    git("commit", "-q", "--allow-empty", "-m", "unreviewed");
    git("update-ref", "refs/remotes/origin/main", "HEAD");
    assert.equal(push(), "deny");
    git("push", "-q", "-f", "origin", "HEAD:refs/heads/feat/refs/heads/main");
    assert.equal(push(), "deny");
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("a full refspec goes to the branch it names, whatever git's settings and symbolic refs say", () => {
  const folder = mkdtempSync(join(tmpdir(), "refspec-"));
  const run_ = (...args: string[]) => spawnSync("git", ["-C", folder, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { encoding: "utf8" });
  const git = (...args: string[]) => assert.equal(run_(...args).status, 0, args.join(" "));
  try {
    assert.equal(spawnSync("git", ["init", "-q", "--bare", "-b", "main", join(folder, "remote.git")]).status, 0);
    git("init", "-q", "-b", "main");
    git("commit", "-q", "--allow-empty", "-m", "one");
    git("remote", "add", "origin", join(folder, "remote.git"));
    git("push", "-q", "origin", "main");
    const reviewed = run_("rev-parse", "HEAD").stdout;
    git("commit", "-q", "--allow-empty", "-m", "unreviewed");
    git("symbolic-ref", "refs/heads/feat/x", "refs/heads/main");
    git("config", "remote.origin.push", "refs/heads/feat/x:refs/heads/main");
    git("config", "push.default", "upstream");
    git("push", "-q", "origin", "refs/heads/feat/x:refs/heads/feat/x");
    assert.equal(run_("ls-remote", "origin", "refs/heads/main").stdout.split("\t")[0], reviewed.trim());
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("autonomous mode merges nothing unless GitHub protects main", () => {
  const unprotected = [null, {}, { ...PROTECTED, enforce_admins: { enabled: false } }, { ...PROTECTED, required_pull_request_reviews: null }];
  for (const protection of [...unprotected, { ...PROTECTED, allow_force_pushes: { enabled: true } }]) {
    assert.equal(autonomously(MERGE_LINE, PASSING, true, protection), "deny", JSON.stringify(protection));
  }
});

test("env -S hides a command, so it asks, and autonomous mode denies it", () => {
  for (const line of ["env -S 'git push origin HEAD:refs/heads/main'", "env -iS 'git status'", "/usr/bin/env --split-string='rm -rf x'", "env -S'git push'"]) {
    assert.equal(autonomously(line, null, false), "ask", line);
    assert.equal(autonomously(line), "deny", line);
  }
  assert.equal(autonomously("env X=1 git status", null, false), "none");
});
