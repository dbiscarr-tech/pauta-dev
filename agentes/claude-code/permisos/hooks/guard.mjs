// PreToolUse hook installed by `pauta-dev setup` in Claude Code: applies the pauta-dev permissions policy to
// each Bash command line. It reads the line much as a shell would, but it is not a shell and not a security
// boundary: what a script, a shell alias, another interpreter (`python -c`, `node -e`, `ssh host cmd`, `source`), a git
// alias from ~/.gitconfig or a `$'\x67it'` escape runs is not seen. A heredoc, substitution or grouping it cannot
// be sure to read as the shell does makes it ask (RQ-063, RQ-064).

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

// The only heredoc opening read for sure: a plain word, maybe wrapped whole in quotes or after one backslash.
const PLAIN_HEREDOC = /^<<-?[ \t]*(?:'[A-Za-z_][\w.-]*'|"[A-Za-z_][\w.-]*"|\\?[A-Za-z_][\w.-]*)(?=$|[ \t\n;&|<>)])/;

/**
 * Splits a command line into its commands (lists of words), including those inside $( ) and backticks.
 * `doubtful` is set on the result when the shell may read the line differently. It never changes
 * how the line is read, so it can only add a question.
 */
function commandsOf(source) {
  const commands = [];
  scan(source, 0, "", commands);
  return commands;
}

/** Index of the ")" that pairs with the "(" at `open`, or -1. */
function closingParen(source, open) {
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === "(") depth += 1;
    else if (source[i] === ")" && --depth === 0) return i;
  }
  return -1;
}

/** Index after the "))" that closes the arithmetic opened at `open`, or -1 if those are two subshells. */
function arithmeticEnd(source, open) {
  const end = closingParen(source, open);
  return end >= 0 && source[end - 1] === ")" ? end + 1 : -1;
}

/** Whether the arithmetic from `open` to `end` may be two subshells for the shell, as in "((a); (b))". */
function maybeSubshells(source, open, end) {
  // A quoted or escaped parenthesis upsets the count, so any quote makes it unsure.
  return closingParen(source, open + 1) !== end - 2 || /["'\\]/.test(source.slice(open, end));
}

/** Reads the substitutions of a text that is otherwise data. */
function substitutions(text, commands) {
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === "\\") {
      // Nested backticks, as inside arithmetic.
      if (commands.inBackticks && text[i + 1] === "`") commands.doubtful = true;
      i += 1;
      continue;
    }
    if (text.startsWith("$((", i)) {
      const end = arithmeticEnd(text, i + 1);
      if (end < 0 || maybeSubshells(text, i + 1, end)) commands.doubtful = true;
    }
    if (text.startsWith("$(", i) && text[i + 2] !== "(") i = scan(text, i + 2, ")", commands) - 1;
    else if (text[i] === "`") i = scan(text, i + 1, "`", commands) - 1;
  }
}

/** Reads from `start` until `closer` (")", "`" or "" for the end) and returns the index after it. */
function scan(source, start, closer, commands) {
  let words = [];
  let word = null;
  let depth = 0;
  let heredocs = [];
  let redirected = false;
  // Unquoted "${" and "[" still open: a "<<" in there is not a heredoc.
  let braces = 0;
  let brackets = 0;
  const doubt = () => (commands.doubtful = true);
  const directlyQuoted = commands.quoteNext === true;
  commands.quoteNext = false;
  // For each "(" still open: the heredocs already pending when it opened "<(", ">(" or "=(", else null.
  const parens = [];
  // Inside backticks, at any depth, the shell looks for the closing one before it reads a heredoc body.
  const outerBackticks = commands.inBackticks === true;
  commands.inBackticks = outerBackticks || closer === "`";
  // The shell finds the closing backtick before it looks at the quotes inside.
  const hidesBacktick = (quoted, closedQuote) => commands.inBackticks && (!closedQuote || /(?<!\\)`/.test(quoted));
  const add = (text) => (word = (word ?? "") + text);
  // Where a ")" may be what ends a substitution.
  const inSubstitution = () => closer === ")" || parens.some((entry) => entry !== null);
  const endWord = () => {
    // The ")" of a "case" pattern may be taken for the end of the substitution. zsh also reads "{case".
    const opensCase = word === "case" && (words.every((entry) => KEYWORDS.has(entry)) || words.some((entry) => BEFORE_CASE.has(entry)));
    if ((opensCase || word === "{case") && inSubstitution()) doubt();
    if (word !== null) {
      // The target of a redirection is not an argument of the command.
      if (redirected) redirected = false;
      else words.push(word);
    }
    word = null;
  };
  const endCommand = () => {
    endWord();
    if (words.length > 0) commands.push(words);
    words = [];
    redirected = false;
  };

  let i = start;
  while (i < source.length) {
    const char = source[i];
    // A parenthesis inside "${…}" may not count for the shell when it looks for the end.
    if ((char === "(" || char === ")") && braces > 0 && inSubstitution()) doubt();
    if (char === closer && (closer !== ")" || depth === 0)) {
      endCommand();
      if (heredocs.length > 0) doubt();
      commands.inBackticks = outerBackticks;
      return i + 1;
    }
    // "<<" split by a line continuation. Only marked: the line is read as before.
    if (char === "<" && /^<(\\\n)+</.test(source.slice(i))) doubt();
    const arithmetic = source.startsWith("$((", i) ? i + 1 : word === null && source.startsWith("((", i) ? i : -1;
    const closed = arithmetic < 0 ? -1 : arithmeticEnd(source, arithmetic);
    if (closed >= 0) {
      if (maybeSubshells(source, arithmetic, closed)) doubt();
      add("");
      substitutions(source.slice(arithmetic + 2, closed - 2), commands);
      i = closed;
    } else if (char === "\\") {
      // Nested backticks: what is escaped here runs as a command.
      if (commands.inBackticks && source[i + 1] === "`") doubt();
      if (source[i + 1] !== "\n") add(source[i + 1] ?? "");
      i += 2;
    } else if (source.startsWith("$'", i)) {
      const from = i + 2;
      // ANSI-C quoting: a backslash also escapes the closing quote.
      add("");
      for (i += 2; i < source.length && source[i] !== "'"; i += 1) add(source[i] === "\\" ? (source[++i] ?? "") : source[i]);
      if (hidesBacktick(source.slice(from, i), i < source.length)) doubt();
      i += 1;
    } else if (char === "'") {
      const end = source.indexOf("'", i + 1);
      const quoted = source.slice(i + 1, end < 0 ? source.length : end);
      if (hidesBacktick(quoted, end >= 0)) doubt();
      add(quoted);
      i = end < 0 ? source.length : end + 1;
    } else if (char === '"') {
      add("");
      let nested = 0;
      for (i += 1; i < source.length && source[i] !== '"'; ) {
        if (source.startsWith("${", i)) nested += 1;
        else if (source[i] === "}" && nested > 0) nested -= 1;
        if (source[i] === "\\") {
          // Inside backticks the shell drops a backslash first, so "\\$(" runs too.
          if (commands.inBackticks && (source[i + 1] === "`" || source.startsWith("\\$(", i))) doubt();
          add(source[i + 1] ?? "");
          i += 2;
        } else if (source.startsWith("$(", i)) {
          commands.quoteNext = true;
          i = scan(source, i + 2, ")", commands);
        } else if (source[i] === "`") i = scan(source, i + 1, "`", commands);
        else add(source[i++]);
      }
      // A "${" left open means these quotes hold others, and a "<<" after them may be plain text.
      if (nested > 0) commands.nestedQuotes = true;
      i += 1;
    } else if (source.startsWith("$(", i)) {
      add("");
      i = scan(source, i + 2, ")", commands);
    } else if (char === "`") {
      add("");
      i = scan(source, i + 1, "`", commands);
    } else if (char === "#" && word === null) {
      const end = source.indexOf("\n", i);
      // In "${…}" or "[[ … ]]" the shell may see no comment here; after ")" it may see none, and so a heredoc.
      const comment = source.slice(i, end < 0 ? source.length : end);
      if (braces > 0 || brackets > 0 || (comment.includes("<<") && source[i - 1] === ")")) doubt();
      // Inside backticks the closing one ends the comment, and what follows it runs.
      if (commands.inBackticks && comment.includes("`")) doubt();
      i = end < 0 ? source.length : end;
    } else if (source.startsWith("<<<", i)) {
      endWord();
      redirected = true;
      i += 3;
    } else if (source.startsWith("<<", i) && words[0] !== "let") {
      endWord();
      const match = /^<<-?[ \t]*(["']?)(\\?)([\w.-]+)\1/.exec(source.slice(i));
      if (match) heredocs.push({ delimiter: match[3], expands: !match[1] && !match[2], dashed: source[i + 2] === "-", at: i });
      if (!PLAIN_HEREDOC.test(source.slice(i)) || braces > 0 || brackets > 0 || commands.inBackticks) doubt();
      i += match ? match[0].length : 2;
    } else if (char === "\n") {
      endCommand();
      i += 1;
      const body = i;
      // A line break inside "${…}" or "[…]" does not start the body.
      if (heredocs.length > 0 && (braces > 0 || brackets > 0)) doubt();
      // Heredoc bodies are data, except the substitutions of those whose delimiter is not quoted.
      for (const { delimiter, expands, dashed, at } of heredocs) {
        // A quote or a substitution that spans lines after "<<" moves where the body starts.
        if (source.slice(at, body - 1).includes("\n")) doubt();
        let closed = false;
        let unmatched = 0;
        while (i < source.length) {
          const end = source.indexOf("\n", i);
          const line = source.slice(i, end < 0 ? source.length : end);
          // The shell wants the closing line exactly, from the start of the line.
          const bare = dashed ? line.replace(/^\t+/, "") : line;
          const wholeLine = source[i - 1] === "\n";
          if (line.trim() === delimiter) {
            if (bare !== delimiter || !wholeLine) doubt();
            closed = true;
            i += line.length + 1;
            break;
          }
          // Inside $( ) bash also closes the heredoc on "EOF)": leave the ")" to be read.
          if (closer === ")" && line.trimStart().startsWith(`${delimiter})`)) {
            if (!bare.startsWith(`${delimiter})`) || !wholeLine) doubt();
            closed = true;
            i += line.indexOf(delimiter) + delimiter.length;
            // zsh does not close there and goes on to an exact line, if there is one.
            const later = source.slice(i).split("\n").slice(1);
            if (later.some((next) => (dashed ? next.replace(/^\t+/, "") : next) === delimiter)) doubt();
            break;
          }
          // bash 3.2 may also close it inside "( )" on a line that only starts with the delimiter.
          if ((closer === ")" || depth > 0) && line.trimStart().startsWith(delimiter) && line.includes(")")) doubt();
          // bash 3.2 also ends "$( )" or "<( )" at a ")" of the body that has no "(" before it.
          if (wholeLine && ((closer === ")" && !directlyQuoted) || parens.some((entry) => entry !== null))) {
            // Parentheses that are escaped, quoted or in a comment do not count for bash.
            const code = line.replace(/\\.|'[^']*'|"(?:\\.|[^"\\])*"/g, "").replace(/(^|[ \t])#.*/, "");
            const openQuote = /['"]/.test(code);
            for (const sign of code) {
              if (sign === "(" && !openQuote) unmatched += 1;
              else if (sign === ")" && unmatched > 0) unmatched -= 1;
              else if (sign === ")") doubt();
            }
          }
          // Without quotes, a final backslash joins lines and "\\$(" still runs.
          if (expands && (line.endsWith("\\") || /\\\\(\$\(|`)/.test(line))) doubt();
          const substitution = expands ? /(?<!\\)(\$\(|`)/.exec(line) : null;
          if (substitution) {
            const from = i + substitution.index + substitution[0].length;
            i = scan(source, from, substitution[0] === "`" ? "`" : ")", commands);
            // The shell finds the closing line first, even inside a substitution.
            if (source.slice(from, i).includes("\n")) doubt();
          } else i += line.length + 1;
        }
        if (!closed) doubt();
      }
      heredocs = [];
    } else if (char === "<" || char === ">" || source.startsWith("&>", i)) {
      // Only "let" gets here with "<<": the shell still reads it as a heredoc.
      if (source.startsWith("<<", i)) doubt();
      // A number right before the operator is its file descriptor, not an argument.
      if (word !== null && /^\d+$/.test(word)) word = null;
      endWord();
      const operator = /^(&>>?|>>|>&|>\||<>|<&|<|>)/.exec(source.slice(i))[0];
      // "<(" and ">(" are process substitutions: what is inside is a command.
      redirected = source[i + operator.length] !== "(";
      i += operator.length;
    } else if (";&|()".includes(char)) {
      if (char === "(") {
        depth += 1;
        parens.push("<>=".includes(source[i - 1] ?? " ") ? heredocs.length : null);
      }
      if (char === ")") {
        depth -= 1;
        // A heredoc opened inside and still without a body: the shell does not take the next lines as such.
        const pending = parens.pop();
        if (typeof pending === "number" && heredocs.length > pending) doubt();
      }
      endCommand();
      i += 1;
    } else if (char === " " || char === "\t") {
      endWord();
      i += 1;
    } else {
      if (char === "{" && word?.endsWith("$")) braces += 1;
      else if (char === "}" && braces > 0) braces -= 1;
      else if (char === "[") brackets += 1;
      else if (char === "]" && brackets > 0) brackets -= 1;
      add(char);
      i += 1;
    }
  }
  endCommand();
  if (heredocs.length > 0) doubt();
  commands.inBackticks = outerBackticks;
  return i;
}

const ASSIGNMENT = /^[A-Za-z_]\w*\+?=/;
const KEYWORDS = new Set(["{", "}", "!", "if", "then", "elif", "else", "while", "until", "do"]);
// Other words that may come before a "case". Not keywords here: that would change how a line is read.
const BEFORE_CASE = new Set(["time", "function", "repeat", "nocorrect"]);
const WRAPPERS = new Set(["corepack", "command", "builtin", "nohup", "time", "nice", "timeout", "stdbuf", "noglob", "env", "sudo", "xargs", "exec"]);
// The options of each wrapper whose value is the next word.
const SHORT_WITH_VALUE = {
  sudo: "ugCDhprtTU",
  timeout: "sk",
  env: "uCS",
  nice: "n",
  stdbuf: "ioe",
  xargs: "InPLdEsa",
  exec: "a",
};
const LONG_WITH_VALUE = new Set(["--user", "--group", "--signal", "--kill-after", "--unset", "--chdir", "--adjustment", "--max-args", "--max-procs"]);

/** Whether a wrapper option takes the next word as its value ("-u root", not "-uroot"). */
function takesNext(wrapper, option) {
  if (option.startsWith("--")) return LONG_WITH_VALUE.has(option);
  const letters = option.slice(1);
  const first = [...letters].findIndex((letter) => SHORT_WITH_VALUE[wrapper]?.includes(letter));
  return first >= 0 && first === letters.length - 1;
}
const GIT_OPTIONS_WITH_VALUE = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env"]);

/** Drops what may come before the program: keywords, variable assignments and wrappers with their options. */
function program(words) {
  let i = 0;
  let wrapper = "";
  const wrappers = [];
  while (i < words.length) {
    const word = words[i];
    if (KEYWORDS.has(word) || ASSIGNMENT.test(word)) i += 1;
    else if (word === "command" && /^-[vV]$/.test(words[i + 1] ?? "")) return { name: "", args: [], wrappers, hidden: false };
    else if (WRAPPERS.has(word)) {
      wrapper = word;
      wrappers.push(word);
      i += 1;
    } else if (wrapper && word.startsWith("-")) i += takesNext(wrapper, word) ? 2 : 1;
    else if (wrapper && /^\d+(\.\d+)?[smhd]?$/.test(word)) i += 1;
    else break;
  }
  const [name = "", ...args] = words.slice(i);
  // The program comes out of an expansion ("$(echo git) push" splits into "" and "push"; "$G push" keeps "$G").
  // A variable inside a path ("$HOME/bin/foo") is not hidden: only the base name decides what runs.
  const base = name.slice(name.lastIndexOf("/") + 1);
  const hidden = /[$`]/.test(base) || (name === "" && args.length > 0);
  return { name: base, args, wrappers, hidden };
}

// The directory Claude Code runs the command in, as the hook input says; empty when it does not say.
let workingDirectory = "";

const deny = (reason) => ({ decision: "deny", reason });
const ask = (reason) => ({ decision: "ask", reason });

/** A short-option cluster (-fdx) or a long option that has the given letter or name. */
const shortHas = (arg, letter) => new RegExp(`^-[A-Za-z]*${letter}[A-Za-z]*$`).test(arg);

const GIT_CONFIG_ENV = /^GIT_CONFIG_(COUNT|KEY_\d+|VALUE_\d+|PARAMETERS|GLOBAL|SYSTEM)=/;
// A config that can define or load an alias hides what git runs.
const hidesAlias = (value) => /^(alias|include|includeif)\./i.test(value ?? "");

function judgeGit(args, words = []) {
  let aliased = words.some((word) => GIT_CONFIG_ENV.test(word));
  let i = 0;
  while (args[i]?.startsWith("-")) {
    if (["-c", "--config-env"].includes(args[i]) && hidesAlias(args[i + 1])) aliased = true;
    if (/^--config-env=/.test(args[i]) && hidesAlias(args[i].slice("--config-env=".length))) aliased = true;
    i += GIT_OPTIONS_WITH_VALUE.has(args[i]) ? 2 : 1;
  }
  const [subcommand, ...rest] = args.slice(i);
  const found = judgeGitCommand(subcommand, rest);
  // A denial still wins over the question about the alias.
  return aliased ? strictest([found, ask("A git alias or config loaded on the command line hides what runs")]) : found;
}

/** The long option `--name` or any prefix of it of at least `min` letters, as git accepts it. */
const longOption = (arg, name, min) => arg.startsWith("--") && arg.length >= min + 2 && `--${name}`.startsWith(arg);

// The line being judged, as written: the parsed words have lost their expansions.
let writtenLine = "";

// The only `git config` of autonomous mode (RQ-071): a whole literal line that reads, with nothing the shell expands.
const CONFIG_READ_LINE = new RegExp(
  String.raw`^git(?:[ \t]+-C[ \t]+[\w./~-]+)?[ \t]+config(?:[ \t]+(?:--global|--local|--system|--worktree|--show-origin|--show-scope|--null|-z|--name-only))*` +
    String.raw`[ \t]+(?:(?:--get|--get-all|--get-regexp|--get-urlmatch|--list|-l|get|list)(?:[ \t]+(?!-)[\w./:@~-]+)*|[A-Za-z][\w-]*\.[\w./-]+)(?:[ \t]+2>&1)?$`,
);

// Git's own commands that autonomous mode uses. Anything else may be an alias, or a name that comes out of an
// expansion; an alias cannot take the place of one of these.
const AUTONOMOUS_GIT = new Set(
  ("add am apply bisect blame branch cat-file check-ignore check-ref-format checkout cherry-pick clean clone commit config describe diff " +
    "fetch for-each-ref grep help init log ls-files ls-remote ls-tree merge merge-base mv notes pull push rebase reflog remote reset " +
    "restore rev-list rev-parse revert rm shortlog show show-ref stash status switch tag version worktree").split(" "),
);

// What can send a later push somewhere else, or hide what git runs.
function redirectsPush(subcommand, rest) {
  if (subcommand === undefined) return false;
  if (!AUTONOMOUS_GIT.has(subcommand)) return true;
  if (subcommand === "config") return !CONFIG_READ_LINE.test(writtenLine.trim());
  const first = rest.find((arg) => !arg.startsWith("-"));
  return subcommand === "remote" && /^(add|set-url|rename|remove|rm|set-head|set-branches)$/.test(first ?? "");
}

function judgeGitCommand(subcommand, rest) {
  if (autonomous() && redirectsPush(subcommand, rest)) return deny("In autonomous mode: only git's own common commands, `git config` as a literal read, and no change of remotes");
  if (subcommand === "reset") return rest.some((arg) => /^--ha(r(d)?)?$/.test(arg)) ? ask("A hard reset discards local work") : null;
  if (subcommand === "clean") {
    let dryRun = false;
    for (let at = 0; at < rest.length; at += 1) {
      const arg = rest[at];
      if (arg === "-e" || arg === "--exclude") at += 1; // its value is a pattern, even if it looks like -n
      else if (/^--exclude=/.test(arg)) continue;
      else if (/^--dry(-run)?$/.test(arg) || shortHas(arg, "n")) dryRun = true;
    }
    return dryRun ? null : ask("git clean deletes untracked files");
  }
  if (subcommand === "branch") {
    const remove = rest.some((arg) => shortHas(arg, "D"));
    const deletes = rest.some((arg) => longOption(arg, "delete", 3) || shortHas(arg, "d"));
    const forces = rest.some((arg) => longOption(arg, "force", 4) || shortHas(arg, "f"));
    return remove || (deletes && forces) ? ask("Deleting a branch that may not be merged discards work") : null;
  }
  if (subcommand !== "push") return null;
  // "+ref" and --mirror overwrite the remote too; git accepts a long option cut short.
  const forced = rest.some((arg) => /^(--force(-w[\w-]*)?(=|$)|--mir|-[A-Za-z]*f[A-Za-z]*$|\+)/.test(arg));
  return forced ? deny("Force pushes are not allowed; ask the owner") : ask("Pushing publishes work");
}

function judgeRm(args) {
  const end = args.indexOf("--");
  const options = end < 0 ? args : args.slice(0, end);
  const has = (short, long) =>
    options.some((arg) => (arg.length > 2 && long.startsWith(arg)) || (/^-[A-Za-z]+$/.test(arg) && short.test(arg)));
  return has(/[rR]/, "--recursive") && has(/f/, "--force") ? deny("Recursive forced deletes are not allowed; ask the owner") : null;
}

// The `gh` commands that only read; any other one asks.
const GH_READS = {
  pr: ["view", "list", "checks", "diff", "status"],
  issue: ["view", "list", "status"],
  run: ["view", "list", "watch"],
  repo: ["view", "list"],
  release: ["view", "list"],
  project: ["view", "list", "item-list", "field-list"],
  label: ["list"],
};

function judgeGh([group, action]) {
  const reads = Object.hasOwn(GH_READS, group) && GH_READS[group].includes(action);
  return reads ? null : ask("GitHub actions are visible outside the machine");
}

// Package managers (RQ-053): installing or running a package by name fetches code from the registry, and a
// misspelled or invented name may be a squatted one. It asks; the lockfile install and what is already installed do not.
// It does not see `npm update`, a package.json edited by hand before `npm install`, a script that installs inside,
// a `cd` earlier in the line before `npx`, a `.npmrc` edited with a file tool, or the package managers (yarn berry,
// bun) that do not read `.npmrc`.
const NPM_OPTIONS_WITH_VALUE = new Set([
  "--prefix", "-C", "--workspace", "-w", "--registry", "--cache", "--userconfig", "--loglevel", "--dir", "--filter", "-F", "--cwd",
  "--omit", "--include", "--tag", "--install-strategy", "--save-prefix", "--before", "--reporter", "--mutex", "--network-concurrency",
]);
// What installs a package by name, creates a project from a package (`create`, `init`) or links one that may be fetched.
const FETCH_COMMANDS = new Set([
  "add", "install", "i", "in", "ins", "inst", "insta", "instal", "isntal", "isnta", "isnt", "isntall", "it", "install-test", "cit", "install-ci-test",
  "create", "init", "innit", "link", "ln", "a",
]);
// Commands that never fetch a package: the scan for a displaced verb stops at them.
const PLAIN_COMMANDS = new Set([
  "run", "run-script", "rum", "urn", "test", "t", "tst", "start", "stop", "restart", "ci", "clean-install", "view", "v", "info", "show",
  "ls", "list", "audit", "pack", "outdated", "explain", "why", "rebuild", "rb", "uninstall", "remove", "rm", "prune", "dedupe", "config", "cache",
  "whoami", "ping", "help", "version", "pkg", "build", "lint", "check",
]);
// What `npx` can take before the name without changing what it runs.
const RUNNER_FLAGS = new Set(["--", "-y", "--yes", "--no", "--no-install", "-q", "--quiet", "-s", "--silent", "--offline", "--prefer-offline"]);
const FETCH_OPTIONS = new Set(["-p", "--package", "-c", "--call"]);
const RUNNER_DIRECTORY_OPTIONS = new Set(["--prefix", "-C", "--dir", "--cwd", "--workspace", "-w"]);
const asksToFetch = ask("Installing or running a package fetches code from the registry");
const asksScripts = ask("Turning off ignore-scripts lets a package run its install scripts");

/** The words that are not options, with their position and without the value of the options that take one. */
function operands(args, manager = "npm") {
  const found = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--") {
      args.slice(i + 1).forEach((word, at) => found.push({ word, at: i + 1 + at }));
      return found;
    }
    if (!arg.startsWith("-")) found.push({ word: arg, at: i });
    else if (NPM_OPTIONS_WITH_VALUE.has(arg) && !(arg === "-w" && manager !== "npm")) i += 1; // pnpm and yarn: -w takes no value
  }
  return found;
}

/** `npx`, `exec`: free only for a plain name that node_modules/.bin already has, with nothing before it that could change what runs. */
function judgeRunner(args) {
  const end = args.indexOf("--");
  const before = end < 0 ? args : args.slice(0, end);
  const [first] = operands(args);
  const options = first ? args.slice(0, first.at) : before;
  const unknown = options.some((arg) => arg.startsWith("-") && !RUNNER_FLAGS.has(arg));
  const wherever = args.some((arg) => FETCH_OPTIONS.has(arg) || RUNNER_DIRECTORY_OPTIONS.has(arg) || /^--(package|call|prefix|dir|cwd|workspace)=/.test(arg));
  if (wherever || unknown) return asksToFetch;
  if (first === undefined) return null;
  const name = first.word;
  const installed = /^\w[\w.-]*$/.test(name) && workingDirectory !== "" && existsSync(join(workingDirectory, "node_modules", ".bin", name));
  return installed ? null : asksToFetch;
}

/** An option or a setting that turns off ignore-scripts, anywhere in the command. */
function turnsScriptsOn(args) {
  return args.some((arg) => /ignore[-_]scripts/i.test(arg) && !/^--ignore-scripts(=(true|1))?$/.test(arg));
}

function judgeNpm(name, args) {
  if (turnsScriptsOn(args)) return asksScripts;
  if (name === "npx" || name === "bunx") return judgeRunner(args);
  const found = operands(args, name);
  for (let i = 0; i < found.length; i += 1) {
    const verb = found[i].word;
    if (/^pub(l(i(s(h)?)?)?)?$/.test(verb) || verb === "unpublish" || verb === "deprecate") return ask("Publishing or retracting a package is visible outside the machine");
    if (PLAIN_COMMANDS.has(verb)) return null;
    if (verb === "dlx") return asksToFetch; // dlx never reads node_modules/.bin: it downloads
    if ((name === "npm" || name === "bun") && (verb === "exec" || verb === "x")) return judgeRunner(args.slice(found[i].at + 1));
    if (FETCH_COMMANDS.has(verb) && i + 1 < found.length) return asksToFetch;
    if (i >= 2) return null; // an option value can displace the verb by a word or two, not more
  }
  return null;
}

/** The agent turning this policy off asks first. */
function judgeClaude(args) {
  const [group, action] = args.filter((arg) => !arg.startsWith("-"));
  const off = /^plugins?$/.test(group ?? "") && ["disable", "uninstall", "remove", "rm"].includes(action);
  return off ? ask("Turning a plugin off needs the owner's approval") : null;
}

/** What `find` runs with -exec and the like. */
function judgeFind(args) {
  const run = [];
  for (let i = 0; i < args.length; i += 1) {
    if (!/^-(exec|ok)(dir)?$/.test(args[i])) continue;
    const end = args.findIndex((arg, at) => at > i && (arg === ";" || arg === "+"));
    run.push(args.slice(i + 1, end < 0 ? args.length : end));
  }
  return strictest(run.map(judge));
}

/** A denial wins over a question. */
function strictest(entries) {
  const found = entries.filter(Boolean);
  return found.find((entry) => entry.decision === "deny") ?? found[0] ?? null;
}

// What `xargs` or a shell `-c` may run with arguments the hook cannot see.
const RUNS_ANYTHING = new Set(["git", "gh", "rm", "npm", "pnpm", "yarn", "bun", "npx", "bunx", "sh", "bash", "zsh", "dash", "eval", "kill", "find"]);
const SHELLS = new Set(["sh", "bash", "zsh", "dash"]);
const hides = (reason) => ask(`${reason}: the hook cannot see what it runs`);

// Only the owner turns autonomous mode on, when opening the session (RQ-071). Any word that assigns the variable
// counts, whatever program takes it, except in a search. Not seen: a name that comes out of an expansion, `read`, and
// settings files.
const SEARCHES = new Set(["grep", "egrep", "fgrep", "rg", "ag"]);
function setsAutonomy(words) {
  const { name, args } = program(words);
  const assigns = (word) => new RegExp(`^${AUTONOMY}\\+?=`).test(word);
  if (words.slice(0, words.length - args.length).some(assigns)) return true;
  if (SEARCHES.has(name) || (name === "git" && args.includes("grep"))) return false;
  if (args.some(assigns)) return true;
  const named = args.some((arg) => arg.includes(AUTONOMY));
  return named && (name === "claude" || name === "launchctl" || (name === "printf" && args.includes("-v")));
}

/** A denial of the command itself wins over the question about the variable. */
function judge(words) {
  const sets = setsAutonomy(words) ? ask("Turning autonomous mode on is the owner's") : null;
  return strictest([judgeCommand(words), sets]);
}

function judgeCommand(words) {
  const { name, args, wrappers, hidden } = program(words);
  const found = judgeProgram(name, args, words);
  if (found?.decision === "deny") return found;
  if (hidden) return hides("A program that comes out of an expansion");
  if (name === "eval") return hides("eval");
  // Only the options before the script count: in `sh script.sh -c x` the -c belongs to the script.
  const shellOptions = args.slice(0, args.findIndex((arg) => !arg.startsWith("-")) < 0 ? args.length : args.findIndex((arg) => !arg.startsWith("-")));
  if (SHELLS.has(name) && shellOptions.some((arg) => /^-[A-Za-z]*c[A-Za-z]*$/.test(arg))) return hides("A shell with -c");
  // A shell with no script reads its commands from the input (a pipe, a here-document).
  const readsInput = SHELLS.has(name) && shellOptions.length === args.length && !args.some((arg) => /^--(version|help)$/.test(arg));
  if (readsInput) return hides("A shell that reads its commands from the input");
  // `env -S` splits one word into a whole command that is never read.
  const splits = (wrappers.includes("env") || name === "env") && words.some((word) => /^(-[A-Za-z0-9]*S|--split-string(=|$))/.test(word));
  if (splits) return hides("env -S");
  if (found) return found;
  return wrappers.includes("xargs") && RUNS_ANYTHING.has(name) ? hides("xargs with a program that takes its arguments from the input") : null;
}

function judgeProgram(name, args, words) {
  if (name === "git") return judgeGit(args, words);
  if (name === "rm") return judgeRm(args);
  if (name === "find") return judgeFind(args);
  if (name === "claude") return judgeClaude(args);
  if (name === "gh") return judgeGh(args);
  if (["npm", "pnpm", "yarn", "bun", "npx", "bunx"].includes(name)) {
    const envOff = words.some((word) => /^npm_config_ignore_scripts=(?!true$|1$)/i.test(word));
    return envOff ? asksScripts : judgeNpm(name, args);
  }
  if (["kill", "pkill", "killall"].includes(name)) return ask("Stopping processes needs confirmation");
  return null;
}

// The only push the hook does not ask about (it gives no opinion, so the permission mode decides): the whole line, written literally, sending work branches to origin under
// their own name, optionally after up to three literal steps joined with `&&`: `cd <path>`, `git add <paths>` and
// `git commit -m <simple message>` (RQ-052). It is matched against the text and not the parsed commands, so nothing
// can be added to it, expanded in it or chained around it: the push is always the last step.
// Limits it does not cover: `cd` (like `-C`) can point at any repository, whose own configuration (`pushurl`, `insteadOf`,
// `core.sshCommand`, git hooks) may change where the push goes or run code; and `git add -A` publishes whatever is untracked.
const WORK_BRANCH_PUSH =
  String.raw`git(?:[ \t]+-C[ \t]+[\w./~-]+)?[ \t]+push(?:[ \t]+(?:-u|--set-upstream|-q|--quiet|-v|--verbose))*[ \t]+origin(?:[ \t]+(?:feat|fix|docs)\/[\w.-][\w./-]*)+(?:[ \t]+2>&1)?`;
const CHANGE_STEP = [
  String.raw`cd[ \t]+[\w./~-]+`,
  String.raw`git[ \t]+add(?:[ \t]+(?:-A|-u|--all|(?!-)[\w./-]+))+`,
  // The message has no `$`, backtick, backslash or line break, so nothing in it is expanded.
  String.raw`git[ \t]+commit[ \t]+(?:-q[ \t]+-m|-qm|-m)[ \t]+(?:"[^"$\x60\\\r\n]*"|'[^'\r\n]*')`,
].join("|");
const WORK_PUSH = new RegExp(`^(?:(?:${CHANGE_STEP})[ \\t]+&&[ \\t]+){0,3}${WORK_BRANCH_PUSH}$`);

// The only work-branch push of autonomous mode (RQ-071): source and destination written in full, with the same name.
const FULL_PUSH = new RegExp(
  `^(?:(?:${CHANGE_STEP})[ \\t]+&&[ \\t]+){0,3}` +
    String.raw`git(?:[ \t]+-C[ \t]+[\w./~-]+)?[ \t]+push(?:[ \t]+(?:-u|--set-upstream|-q|--quiet|-v|--verbose))*[ \t]+origin` +
    String.raw`(?:[ \t]+refs\/heads\/((?:feat|fix|docs)\/[\w.-][\w./-]*):refs\/heads\/\1(?![\w./-]))+(?:[ \t]+2>&1)?$`,
);

// The routine `gh` writes of the method (RQ-072), which the hook does not ask about either: create or edit an issue
// or a PR, add or move a card on the board. Like the push, it is matched against the whole line, so nothing can be
// chained, redirected or expanded in it, and it only holds in the project folder of the session: after a `cd`, or in a
// cloned repository, `gh` would write elsewhere. There is no `--repo`, no URL for an issue or a PR and no short option.
// Limits it does not cover: `gh` takes its repository from git's configuration and from `GH_REPO` (in a fork it may be
// the original one), and `--body-file` publishes whatever file it names.
// A value is a plain word, or a quoted one that the shell leaves as it is.
const VALUE = String.raw`(?:(?:~\/)?[\w./][\w./:,@-]*|"[^"$\x60\\\r\n]*"|'[^'\r\n]*')`;
// One level of repetition only: a repeated group inside another takes exponential time on a line that does not match,
// and the hook would time out before it can deny what follows.
const options = (valued, ...others) => String.raw`(?:[ \t]+(?:${[String.raw`--(?:${valued})[ \t]+${VALUE}`, ...others].join("|")}))+`;
const OUTPUT = String.raw`(?:[ \t]+--format[ \t]+json)?(?:[ \t]+--jq[ \t]+${VALUE})?`;
const WORK_HEAD = String.raw`--head[ \t]+(?:feat|fix|docs)\/[\w.-][\w./-]*`;
const ROUTINE_GH = new RegExp(
  `^gh[ \\t]+(?:${[
    `issue[ \\t]+create${options("title|body|body-file|label")}`,
    // No labels on an edit: `gh issue edit` also edits a PR, and a label may set off a merge or a deploy.
    `issue[ \\t]+edit[ \\t]+\\d+${options("title|body|body-file")}`,
    `pr[ \\t]+create${options("title|body|body-file|base", "--draft", WORK_HEAD)}`,
    `pr[ \\t]+edit[ \\t]+\\d+${options("title|body|body-file")}`,
    // The card must be of an issue or PR of the board's own owner.
    `project[ \\t]+item-add[ \\t]+\\d+[ \\t]+--owner[ \\t]+(?<owner>[\\w-]+)[ \\t]+--url[ \\t]+https://github\\.com/\\k<owner>/[\\w.-]+/(?:issues|pull)/\\d+${OUTPUT}`,
    `project[ \\t]+item-edit(?:[ \\t]+--(?:id|project-id|field-id|single-select-option-id)[ \\t]+[\\w-]+)+${OUTPUT}`,
  ].join("|")})(?:[ \\t]+2>&1)?$`,
);

/** Whether the command runs where the session started. Unknown counts as no. */
const inProjectFolder = () => workingDirectory !== "" && workingDirectory === process.env.CLAUDE_PROJECT_DIR;

// Autonomous mode (RQ-071): the variable is read from the hook's own environment, which is the one the session was
// opened with; a command cannot change it. Nobody is there to answer, so what would ask is denied, and the agent may
// merge to the integration branch, never to main.
const AUTONOMY = "PAUTA_AUTONOMO";
const autonomous = () => process.env[AUTONOMY] === "1";
const INTEGRATION = "integracion";
// Creates the integration branch, or moves it forward, from main; it cannot force. The full ref name, so that no
// tag or branch called origin/main can stand for it.
const INTEGRATION_PUSH = new RegExp(
  `^git[ \\t]+push[ \\t]+origin[ \\t]+refs/remotes/origin/main:refs/heads/${INTEGRATION}(?:[ \\t]+2>&1)?$`,
);
// The PR the owner merges, from the integration branch to main.
const INTEGRATION_PR = new RegExp(
  `^gh[ \\t]+pr[ \\t]+create${options("title|body|body-file|base", "--draft", `--head[ \\t]+${INTEGRATION}`)}(?:[ \\t]+2>&1)?$`,
);
// The only merge allowed: one PR by number, with a merge commit, of the very commit whose checks were read.
const MERGE = /^gh[ \t]+pr[ \t]+merge[ \t]+(\d+)[ \t]+--merge[ \t]+--match-head-commit[ \t]+([0-9a-f]{40})(?:[ \t]+2>&1)?$/;

/** Null when the local copy of main is the very commit the remote has, so nothing unreviewed goes with the push. */
function judgeIntegrationPush() {
  const git = (args, timeout) => spawnSync("git", args, { cwd: workingDirectory, encoding: "utf8", timeout });
  const local = git(["rev-parse", "--verify", "refs/remotes/origin/main"], 2000);
  const remote = git(["ls-remote", "origin", "refs/heads/main"], 6000);
  // ls-remote matches the end of a ref name, so only the line of that very ref counts.
  const main = (remote.stdout ?? "").split("\n").map((line) => line.split("\t")).find(([, ref]) => ref === "refs/heads/main");
  const same = local.status === 0 && remote.status === 0 && main?.[0] === local.stdout.trim();
  return same ? null : deny("origin/main is not the main of the remote: run `git fetch origin` first");
}

/**
 * Whether GitHub itself keeps unreviewed commits out of main: a pull request is required, administrators included,
 * and nothing is forced. It reads the classic branch protection; a ruleset is not seen.
 */
function mainIsProtected() {
  const read = spawnSync("gh", ["api", "repos/{owner}/{repo}/branches/main/protection"], { cwd: workingDirectory, encoding: "utf8", timeout: 3000 });
  if (read.status !== 0) return false;
  const rules = JSON.parse(read.stdout);
  return Boolean(rules.required_pull_request_reviews) && rules.enforce_admins?.enabled === true && rules.allow_force_pushes?.enabled !== true;
}

/** Null when the PR may be merged: the hook asks GitHub itself, and whatever it cannot confirm is denied. */
function judgeMerge(number, commit) {
  const fields = "baseRefName,headRefName,headRefOid,isCrossRepository,reviewDecision,latestReviews,statusCheckRollup";
  // Both calls fit within the 10 seconds hooks.json gives the hook.
  const view = spawnSync("gh", ["pr", "view", number, "--json", fields], { cwd: workingDirectory, encoding: "utf8", timeout: 5000 });
  if (view.status !== 0) return deny("The pull request could not be read, so it is not merged");
  const pr = JSON.parse(view.stdout);
  // The hook reads lines and can be got around; a protected main at least stops direct and forced pushes (RQ-071).
  if (!mainIsProtected()) return deny("main is not protected on GitHub (pull request required, administrators included), so nothing is merged");
  if (pr.baseRefName !== INTEGRATION) return deny(`Only a pull request to ${INTEGRATION} is merged; main is the owner's`);
  if (pr.isCrossRepository !== false || !/^(feat|fix)\//.test(pr.headRefName)) return deny("Only a feat/ or fix/ branch of this repository is merged");
  if (pr.headRefOid !== commit) return deny("The head of the pull request is another commit");
  // Without required reviews GitHub may leave the decision empty, so the reviews are read too.
  const reviews = [{ state: pr.reviewDecision }, ...(pr.latestReviews ?? [])];
  if (reviews.some((review) => review.state === "CHANGES_REQUESTED")) return deny("Someone asked for changes on this pull request");
  const checks = pr.statusCheckRollup ?? [];
  // A check run has a status and a conclusion; a commit status only has a state.
  const passed = (check) => (check.state ?? (check.status === "COMPLETED" ? check.conclusion : "")) === "SUCCESS";
  // The project's CI is the job `check` of the template; another green status does not stand for it.
  if (!checks.some((check) => check.name === "check" && passed(check))) return deny("The `check` job of the CI has not passed");
  return checks.every(passed) ? null : deny("A check is pending or not successful");
}

/** The strictest decision over every command of the line, or null to leave it to Claude Code. */
function decide(line) {
  writtenLine = line;
  if (!autonomous()) return judgeLine(line);
  const text = line.trim();
  if (inProjectFolder()) {
    const merge = MERGE.exec(text);
    if (merge) return judgeMerge(merge[1], merge[2]);
    if (INTEGRATION_PUSH.test(text)) return judgeIntegrationPush();
    if (INTEGRATION_PR.test(text)) return null;
  }
  // A branch name alone lets git's settings, or a symbolic ref, choose where it goes; a full refspec does not.
  if (FULL_PUSH.test(text)) return null;
  if (WORK_PUSH.test(text)) return deny("In autonomous mode, push as `git push origin refs/heads/<branch>:refs/heads/<branch>`");
  const found = judgeLine(line);
  if (found?.decision !== "ask") return found;
  return deny(`${found.reason}. Autonomous mode: leave it pending for the owner and go on with something else`);
}

function judgeLine(line) {
  if (WORK_PUSH.test(line.trim())) return null;
  if (inProjectFolder() && ROUTINE_GH.test(line.trim())) return null;
  const commands = commandsOf(line);
  // Last, so that any other reason keeps its place.
  // Quotes inside quoted "${…}" mislead the hook when what it then takes as quoted, a comment or a heredoc hides text.
  const unsure = commands.doubtful || (commands.nestedQuotes && /['#(]|<</.test(line));
  const doubt = unsure ? hides("A heredoc or substitution that may not be read as the shell reads it") : null;
  return strictest([...commands.map(judge), doubt]);
}

// A failure here (unreadable input included) ends with a non-zero code, and hooks.json blocks on failure.
let input = "";
for await (const chunk of process.stdin) input += chunk;
const hookInput = JSON.parse(input);
const command = hookInput.tool_input.command;
workingDirectory = typeof hookInput.cwd === "string" ? hookInput.cwd : "";
const result = decide(command);
if (result) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: result.decision,
        permissionDecisionReason: `pauta-dev: ${result.reason}`,
      },
    }),
  );
}
