# pauta-dev

[![npm](https://img.shields.io/npm/v/pauta-dev)](https://www.npmjs.com/package/pauta-dev) [![CI](https://github.com/dbiscarr-tech/pauta-dev/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/dbiscarr-tech/pauta-dev/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/npm/l/pauta-dev)](LICENSE)

A working method for AI coding agents (Claude Code, Codex, Gemini CLI, opencode, Cursor, GitHub Copilot and Windsurf), plus the installer that puts it in each one: global rules in the style of `AGENTS.md`, a catalog of standards and Agent Skills, versioned in one place. This folder is the **source**: you edit it here, and `pauta-dev setup` copies it into each agent.

The method in one line: **the state lives in the repository, not in the session**. Every requirement is an [OpenSpec](https://github.com/Fission-AI/OpenSpec) change; each finished task is ticked in `tasks.md` with its evidence and committed on the spot, so any agent can pick the work up where another one left it. A human decides what matters (merges, publishing, business rules).

> **Language.** This README, `global/METODO.md` (the method) and `docs/metodologia.md` are in English. The standards (`standards/`), the skills (`skills/`), the maintainer's personal preferences (`global/CLAUDE.md`), `GUIA.md` and the rest of `docs/` are in Spanish. Agents read them fine, but plan for it.

## What you get

| Profile | Installs |
| --- | --- |
| `base` | The method (`global/METODO.md`), the standards catalog and the generic skills. No personal preferences and no sales model. |
| `personal` | Everything: the method plus the maintainer's preferences (`global/CLAUDE.md`), the sales model (`products/saas.md`), every skill and command, and agent permissions. |

Choose `base` with `--perfil base` or at the profile question: for a first install the default is `personal`, which installs the maintainer's preferences and permissions; after that it is the profile already installed. Going from `personal` to `base` removes the permission hook, so `setup` warns you and asks again. `setup` shows its plan first, and if you already have a global rules file it backs it up before replacing it. The installed rules begin with a section, **Defaults you can change**, with the values that depend on a person: who decides the merge (the repository owner by default), which review findings the agent may fix without waiting, the language, and the default model. Edit that section in the installed copy to make the method yours.

The method assumes a web app unless the project says otherwise: **Change types** in the rules adapts the gate, where a change is tested and how much OpenSpec it needs for infrastructure and configuration, shared libraries, method or content, analysis or decision, and paperwork.

## A change, end to end

This is the loop the rules ask every agent to follow, shown for a requirement `RQ-042` that adds an export button.

1. **Requirement.** `docs/REQUIREMENTS.md` gets a row `RQ-042` (what and why) and a GitHub issue `RQ-042: …` labelled `backlog`.
2. **Branch.** `feat/RQ-042-export`; the issue moves to *In Progress* on the project board.
3. **Propose.** `/opsx:propose` writes `proposal.md`, the spec deltas, `design.md` (with the standards it applies) and `tasks.md`. The agent stops and waits for your approval.
4. **Apply, one task at a time.** For each task the agent implements it (in orchestrator mode, meant for large changes, a fresh subagent on a cheaper model does, and the session verifies the diff and runs `npm run check`), ticks it in `tasks.md` with its evidence (the test or command that shows it) and commits.
5. **Review.** `/revisar-cambio` reviews the diff in a clean context (by default, Sonnet for code and Opus for security) and writes `review.md`: each finding is marked either *delegable* (the agent fixes it) or *waits for the owner*.
6. **Close.** `openspec validate --strict`, the change is archived in the same PR, the row turns ✅, and the PR carries `Closes #N`.
7. **Merge.** You do it, with CI green.

The full list of conditions is the **Definition of done** in [`global/METODO.md`](global/METODO.md); the reasoning is in [`docs/metodologia.md`](docs/metodologia.md).

## What is in this folder

| Folder | What it is | Installed at |
| --- | --- | --- |
| `global/METODO.md` | The method: principles, workflow, Definition of done, security, and the index "Before X, read Y". | The rules file of each agent (see the table below) |
| `global/CLAUDE.md` | The maintainer's personal preferences (Spanish). Installed after `METODO.md` by the `personal` profile only. | Same file |
| `standards/` | Catalog of standards read before a specific task: architecture, API, data, identity, security, observability, integrations, interface, delivery, infrastructure, shared modules (see its `README.md`); plus the `method-*.md` annexes of the method, read only when its rules say so. | `~/.claude/standards` |
| `products/` | Model for apps sold as a service (`saas.md`). `personal` profile only. | `~/.claude/products` |
| `skills/` | Skills in the Agent Skills format: `/revisar-cambio`, `/evaluar-estandares`, `/analizar-ux`, `/disenar-interfaz`, `/recorrido-arquitectura`, `/documentar-entrega`, and, in `personal`, `/nuevo-proyecto` and `/auditar-normas`. | each agent's skills folder |
| `commands/` | Personal commands (`/document-feature`). | `~/.claude/commands/` |
| `agentes/<id>/agente.json` | Adapter per agent: where it reads rules, skills and commands, and its official sources with the verification date. | (read by the installer) |
| `agentes/…` permission files | The permissions policy for Claude Code (`permisos/`, a plugin with a hook), Codex (`ia_dev.rules`), Gemini CLI (`ia_dev.toml`) and opencode (`opencode.jsonc`). | each agent's config folder |
| `agentes/claude-code/subagentes/` | Subagent definitions `pauta-revisor` (no file editing) and `pauta-implementador`, with their tools, model and effort, in both profiles. Claude Code only. | `~/.claude/agents/` |
| `perfiles/` | What each profile installs. | (read by the installer) |
| `src/` | The installer (Node.js 24 and TypeScript). | package `pauta-dev` |
| `docs/` | The method, the modules, the dependencies and how to use everything. | (read only) |

## Documentation

- [`docs/metodologia.md`](docs/metodologia.md): the working method, the rule layers, the OpenSpec workflow and the Definition of done.
- [`docs/modulos.md`](docs/modulos.md): content (standards, skills, adapters, profiles) and installer modules.
- [`docs/dependencias.md`](docs/dependencias.md): dependencies, external tools and supported agents.
- [`docs/uso.md`](docs/uso.md): install, edit, publish and use the skills.
- [`GUIA.md`](GUIA.md): how to start a new project, step by step.

## Install or update

Requires Node.js 24 or later. The package is public on npm as `pauta-dev`; nothing needs configuring (no token, no registry). The installed command is `pauta-dev`, so `npx pauta-dev` runs it. `ia_dev`, its earlier name, still works as an alias.

```bash
npx pauta-dev@latest setup
```

You can also run it from a clone, with no registry: `npm ci && npm run build && node dist/cli.js setup`.

The sales model (`products/`) does not travel in the npm package. From the package, the `personal` profile installs everything else and warns that the products are missing; to get them, install from a clone.

1. Choose the agents. Installed ones show as "(detected)", but none is chosen for you.
2. Choose the profile: `personal` or `base`. Enter keeps the installed one (`personal` on a first install).
3. Review the plan: every file, whether it is created, replaced or backed up, and why.
4. Approve and restart the agents.

What it does with what you already had:
- **Backup:** before it replaces or removes an existing file, it copies that file to `~/.ia_dev/respaldos/<YYYYMMDD-HHMMSS>/`, at its path relative to your home (files outside home go under `raiz/`). This includes an unedited file from a previous pauta-dev version. The folder is readable only by you.
  - Restore a file by hand, for example: `cp ~/.ia_dev/respaldos/20261216-093000/.claude/CLAUDE.md ~/.claude/CLAUDE.md`.
  - Backups accumulate; nothing deletes them. Delete the old folders yourself. They may contain secrets that were in your configuration files.
  - Copies made by older versions, named `<file>.ia_dev.respaldo-<YYYYMMDD-HHMMSS>`, stay where they are.
- **Manifest:** `~/.ia_dev/manifiesto.json` records what was installed, in one section per agent and folder. It upgrades itself the next time you run `setup`. On update it replaces what you did not touch, backs up what you edited, and removes what no longer ships unless you changed it (backing that up too).
- **`instalar.sh` links:** it replaces them with copies, without touching the clone.

Options for scripts:
- `--agente <id>`, repeatable: `claude-code`, `opencode`, `codex`, `gemini-cli`, `cursor`, `copilot` or `windsurf`;
- `--perfil <name>`: without it, the installed profile is kept, and folders with different profiles need it. Removing the permission hook with `--yes` requires it;
- `--dry-run`: only shows the plan;
- `--yes`: applies without asking, and requires `--agente`.

**Agent directory:** if an agent has a variable to change its configuration directory (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`, `GEMINI_CLI_HOME`, `COPILOT_HOME`), the installer honors it. For example, `CODEX_HOME=~/.codex-client npx pauta-dev setup --agente codex`.

**Several configuration folders:** each agent and folder is a separate installation, with its own section in the manifest. Installing in one never removes another's files. A file shared between folders (for example, the Codex skills in `~/.agents/skills`) follows the last install, and the plan warns you when that changes a file in another section.

**Going back to an older pauta-dev:** its `doctor` does not know the per-folder sections and fails on the new entries. Use the current version's `doctor` to check them.

### Check an installation

```bash
npx pauta-dev doctor
```

`doctor` is read-only. It checks every configuration folder recorded in the manifest, whatever the environment variables say. If a recorded folder no longer exists, it reports it and says how to forget it: delete that entry from `~/.ia_dev/manifiesto.json`. For every other file recorded in the manifest it says whether it is up to date, missing, edited by you, or outdated (the package would now install something else). It also lists files the package would now add (`new`) or no longer installs (`removed`). It also says which folder has no permission hook because of its profile; that alone is not a problem. It exits with 0 when everything is up to date and 1 when something needs a look; run `setup` (use `--dry-run` first) to fix it.

### After editing this folder

Copies are not refreshed on their own. To install what you have in the clone, without publishing a version:

```bash
npm ci && npm run build && node dist/cli.js setup
```

To publish a version: bump `version` in `package.json` and, once merged into `main`, create the tag `v<version>`. `release.yml` publishes the package to the public npm registry with provenance and creates the GitHub Release with the SBOM.

## Several code agents

Any agent can take a change where another left it: the state lives in the project repository (`tasks.md` and one commit per finished task), not in the agent. This folder is the single source of the rules (`global/METODO.md`, plain Markdown like `AGENTS.md`) and of the skills (`SKILL.md` format). Each agent has only a thin adapter: paths and permissions.

| Agent | Global rules | Skills | Permissions |
| --- | --- | --- | --- |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude/skills` (and commands in `~/.claude/commands`) | plugin `agentes/claude-code/permisos/`, at `~/.claude/skills/pauta-dev-permisos` |
| opencode | `~/.config/opencode/AGENTS.md` | `~/.config/opencode/skills` | `agentes/opencode/opencode.jsonc` |
| Codex | `~/.codex/AGENTS.md` | `~/.agents/skills` | `agentes/codex/ia_dev.rules`, at `~/.codex/rules/ia_dev.rules` |
| Gemini CLI | `~/.gemini/GEMINI.md` | `~/.gemini/skills` | `agentes/gemini-cli/ia_dev.toml`, at `~/.gemini/policies/ia_dev.toml` |
| Cursor | a pointer in Customize → Rules, pasted by hand; full rules at `~/.cursor/ia_dev/AGENTS.md` | `~/.cursor/skills` | to configure by hand (see "Permissions of the other agents") |
| GitHub Copilot (CLI) | `~/.copilot/copilot-instructions.md` | `~/.copilot/skills` | to configure by hand |
| Windsurf (Devin Desktop) | a pointer in `~/.codeium/windsurf/memories/global_rules.md`, which accepts up to 6,000 characters; full rules at `~/.codeium/windsurf/ia_dev/AGENTS.md` | `~/.codeium/windsurf/skills` | to configure by hand |

### What works in each agent

Only Claude Code has been used with this method. The other columns come from each agent's documentation (read on 2026-12-19; sources in its `agente.json`): the installer's tests cover where files go, not how the agent behaves.

| | Claude Code | opencode | Codex | Gemini CLI | Cursor ¹ | Copilot CLI | Windsurf ² |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Rules and catalog | yes | yes | yes | yes; project rules need `context.fileName` ³ | alternative: paste a pointer by hand | yes | alternative: pointer to the full copy |
| Skills | yes | yes | yes | yes | yes | yes | yes |
| Subagents with their own model | yes, with `pauta-*` installed | supported, `pauta-*` not installed | supported, `pauta-*` not installed | supported, `pauta-*` not installed | supported, `pauta-*` not installed | supported, `pauta-*` not installed | supported (experimental), `pauta-*` not installed |
| Read-only reviewer | partial: the shell stays | alternative: by permissions | no: inherits the sandbox | alternative: by tool list | alternative: `readonly` | alternative: by tool list | alternative: by tool list |
| Browser for testing screens | yes, with an extension or MCP | through MCP | through MCP | built in, off by default | through MCP | not confirmed | not documented |
| Permissions installed | yes | yes | yes | yes | no: by hand | no: by hand | no: by hand |
| Session audit (`/auditar-normas`) | yes | no: git and GitHub only | no: git and GitHub only | no: git and GitHub only | no: git and GitHub only | no: git and GitHub only | no: git and GitHub only |

Only Claude Code gets a reviewer definition installed: in the others, read-only is a rule of conduct unless you create such an agent yourself (the table shows which ones can restrict it, and how).

Without a browser, `/disenar-interfaz` does not walk the screens, and the test in the running app is not skipped: the owner runs it. Without a clean context for review, the rules for a non-independent review apply.

¹ cursor.com redirects its documentation to docs.grok.com; those pages are the source. ² Devin Local, the successor in its documentation. ³ Gemini CLI reads `GEMINI.md`; `/nuevo-proyecto` adds `AGENTS.md` in `.gemini/settings.json` when that file does not exist; if it does, you add it yourself.

### Agent permissions

The policy is the same everywhere, except for work branches and the routine `gh` writes in Claude Code (below): ask for confirmation for `git push`, the `gh` commands that write and `kill` (also `pkill` and `killall`); deny `git push --force` (and `-f`) and `rm -rf` (and `-fr`). `pauta-dev setup` installs it in Claude Code, opencode, Codex and Gemini CLI, each in its own files. `git commit` does not ask. In Claude Code and opencode, `gh` commands that only read (`view` and `list` of pull requests, issues, runs, repositories, releases and projects, `pr checks`, `pr diff`, `pr status`, `issue status`, `run watch`, `project item-list` and `field-list`, `label list`) do not ask either; Codex and Gemini CLI ask for every `gh`.

- **Autonomous mode (Claude Code):** for hours of unattended work. Open the session with `PAUTA_AUTONOMO=1 claude` and send one message with the queue of requirements, saying that the agent merges to `integracion` without human review. The hook then denies what it would ask about, and lets through only a merge to `integracion` with every check green. It needs `main` protected on GitHub (pull request required, administrators included): it stops direct and forced pushes, but not a merge made with your token by an agent that gets around the hook. Private repositories need a paid plan for it. The project's CI must run on pull requests to `integracion`. Details in `standards/method-autonomous.md`.
- **Claude Code:** a plugin of the skills folder with a hook that reads each Bash command before it runs; `settings.json` is not touched. It applies in auto mode too, and sessions without a person (`claude -p`) cannot run the commands that ask. The one push that does not ask is a whole line written literally as `git push origin feat/name` (`fix/` and `docs/` too; `-C dir`, `-u`, `-q`, `-v` and `2>&1` are accepted); then Claude Code's own permissions decide. Anything added to it asks: another command chained before or after, quotes, variables, substitutions, a redirection, `src:dst`, another remote or a bare `git push`. This exception does not look at git's configuration (`remote.origin.url`, `pushurl`, `push.default`, `mirror`), even if an earlier command changed it, at variables already set in the session, at `pre-push` hooks or at a `git` alias or function, so a commit can leave for wherever that configuration points without anyone approving it. The routine `gh` writes do not ask either: `gh issue create` and `edit`, `gh pr create` and `edit`, and `gh project item-add` and `item-edit`, each as a whole literal line (only `2>&1` added) with long options from a closed list, run in the folder the session started in. `--repo`, `-R`, short options, a URL as the issue or PR, a `cd` before them or anything else asks, and so do `merge`, `delete`, `comment`, releases, secrets and `gh api`. Labels pass only in `gh issue create`: `gh issue edit` also edits a PR, and a label may set off an automation. **What this accepts:** an agent misled by third-party text can publish an issue or a PR in the project's repository before you see it, with the content of any local file through `--body-file`; it can replace the title or text of any existing issue or PR there; and it can add or move cards on any board your token can write to, not only the project's. The destination is whatever git's configuration and `GH_REPO` say (in a fork it may be the original repository). The hook recognizes chained commands, `git -C dir push`, wrappers such as `sudo -u root`, `xargs` or `exec`, `find -exec`, and the force flag in any position; `git push origin +main` and `--mirror` are denied too. It also asks before `claude plugin disable` or `uninstall`, so the agent does not turn it off on its own. It does not see what `eval`, `sh -c`, a script or an alias runs, a program or flag held in a variable or written with `$'…'` escapes, or a change to the plugin's files or to `settings.json` by other means. If the hook fails (for instance, `node` is not on the `PATH`), every Bash command is blocked (Claude Code 2.1.295 or later; before that it lets them through). An administrator can block plugins of the skills folder, and then it is skipped without a notice: check with `claude plugin list`. Tested with 2.1.353. To turn it off yourself: `claude plugin disable pauta-dev-permisos@skills-dir`.

- **Limits of Codex and Gemini CLI:** both match by command prefix. Codex denies `git push` with `--force`, `-f`, `-fu`, `-uf` or `--force-with-lease` **right after `push`**; it does not cover `--force=…` or the flag in another position (`git push origin --force`), which only ask for confirmation. Gemini CLI's rule looks at the whole command and catches `--force` (also `--force-with-lease` and `--force=…`) and the short flags with `f` in any position; it also denies a commit message that names the flag, because it is the same text. Codex's rules are experimental according to its documentation.
- **Workarounds the other agents do not cover** (opencode's neither): `git -C dir push` and `git -c k=v push` (no confirmation), `git push origin +main` (only asks), and `sudo rm -rf`, `rm -r -f`, `rm -Rf`, `rm --recursive --force`, `command rm -rf`, `env git push --force` and `xargs rm -rf` (not denied). The policy reduces mistakes; it is not a barrier against an agent trying to get around it.
- **Reading `~/.claude/`:** opencode needs it declared; for Codex and Gemini CLI their documentation does not cover it. If the agent asks, approve it or add it to its configuration.
- **Tested:** the syntax follows the official documentation and this repository's tests check the policy; it has not been tested against installed Codex or Gemini CLI. The first time you install one, check that it asks for confirmation for `git push` (in Codex: `codex execpolicy check --rules ~/.codex/rules/ia_dev.rules -- git push origin main`).

### Permissions of the other agents

`pauta-dev setup` does not install permissions in Cursor, GitHub Copilot (CLI) or Windsurf, and the summary says so. Configure them by hand with the policy above:

- **Cursor:** in `~/.cursor/cli-config.json`, `permissions.deny` and `permissions.allow` with `Shell(command)`; the file also holds your settings, and the installer does not merge JSON. It covers only Cursor's CLI.
- **GitHub Copilot (CLI):** it only denies with per-session flags (`copilot --deny-tool='shell(git push --force)' --deny-tool='shell(rm)'`); there is no persistent file to deny commands.
- **Windsurf:** the `windsurf.cascadeCommandsAllowList` and `windsurf.cascadeCommandsDenyList` keys of the app settings (the deny list asks for approval, it does not block).

Standards and products are installed once, in `~/.claude/standards` and `~/.claude/products`, where the rules cite them. Several agents also read `~/.claude/skills` or `~/.agents/skills`, so with more than one agent a skill may show up twice. It is the same skill and causes no problems.

To add a new agent:
1. Find in its official documentation where it reads its global rules, its skills and its configuration, and which variable changes its directory.
2. Create `agentes/<id>/agente.json` with those paths, the sources and the verification date, and its permissions file if it has one; declare `subagentes` (`null`, or the folder with its definitions and where they go). Add the `id` to the list in `src/content.test.ts`.
3. Permissions: the policy in "Agent permissions" (confirm `git push`, `gh` commands that write and `kill`; deny `git push --force` and `rm -rf`; let it read `~/.claude/`). If the agent reads it from its own file, install it with `permisos` in its `agente.json`; if it shares a file with the user's settings, leave it to configure by hand and document it here.
4. Test with `node dist/cli.js setup --agente <id> --dry-run`, then install it; check that the agent loads the rules and all the skills.
5. Test it by taking a change halfway through.
6. Add it to the table above.

## License

MIT (see [`LICENSE`](LICENSE)).
