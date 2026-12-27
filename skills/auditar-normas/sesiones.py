#!/usr/bin/env python3
"""What Claude actually did, per git branch, in the Claude Code sessions of a project.

Reads the local transcripts (<config folder>/projects/<project>/**/*.jsonl, subagents included) of every known
Claude Code config folder (~/.claude, CLAUDE_CONFIG_DIR and those `pauta-dev setup` recorded) and counts, per branch:
reviews run by Claude (Skill tool) or typed by Diego (slash command), findings reported, and the gate commands
run through Bash. A repeated entry counts once. Names the folders it read on stderr. Read only.
Usage: sesiones.py [project path] [branch]. Without a branch, the table per branch; with one, the timeline of its
reviews and of what Diego was told in the main thread versus what stayed in subagents.
"""
import collections, glob, json, os, re, sys

project = os.path.realpath(sys.argv[1] if len(sys.argv) > 1 else os.getcwd())


def config_folders():
    """Same three sources as revisar-cambio/verificar-aprobacion.mjs; the skills are installed separately."""
    home = os.path.expanduser("~")
    folders = [os.path.join(home, ".claude")]
    if os.environ.get("CLAUDE_CONFIG_DIR"):
        folders.append(os.environ["CLAUDE_CONFIG_DIR"])
    try:
        with open(os.path.join(home, ".ia_dev", "manifiesto.json"), encoding="utf-8") as manifest:
            for key, section in json.load(manifest)["secciones"].items():
                if key.split("@")[0] == "claude-code" and isinstance(section.get("directorio"), str):
                    folders.append(section["directorio"])
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        pass  # Without a readable manifest only the default folders are known.
    return list(dict.fromkeys(os.path.realpath(folder) for folder in folders))


def transcript_entries():
    """The entries of the project's transcripts in every folder, each uuid once."""
    uuids = set()
    for folder in transcripts:
        for path in sorted(glob.glob(os.path.join(glob.escape(folder), "**", "*.jsonl"), recursive=True)):
            with open(path, encoding="utf-8", errors="ignore") as lines:
                for line in lines:
                    try:
                        entry = json.loads(line)
                    except ValueError:
                        continue
                    if not isinstance(entry, dict):
                        continue
                    uuid = entry.get("uuid")
                    if uuid:
                        if uuid in uuids:
                            continue
                        uuids.add(uuid)
                    yield entry


name_of_project = re.sub(r"[^A-Za-z0-9]", "-", project)
candidates = [os.path.join(folder, "projects", name_of_project) for folder in config_folders()]
transcripts = [folder for folder in candidates if os.path.isdir(folder)]

REVIEWS = ("revisar-cambio", "code-review", "security-review", "simplify", "recorrido-arquitectura")
COMMANDS = {
    "check": r"npm run check\b",
    "test": r"\b(npm test|vitest)\b",
    "validate": r"openspec validate",
    "audit": r"npm audit",
    "app": r"playwright|chromium|curl [^|]*localhost|next (dev|start)|npm run (dev|start)",
    "pr": r"gh pr create",
}
COLUMNS = ["revisar-cambio", "code-review", "security-review", "hallazgos", "check", "test", "validate", "audit", "app", "pr"]

stats = collections.defaultdict(collections.Counter)
seen = {}  # branch -> [first, last] timestamp


def text_of(content):
    if isinstance(content, str):
        return content
    return " ".join(c.get("text", "") for c in content if isinstance(c, dict) and c.get("type") == "text")


entries = list(transcript_entries())
for entry in entries:
    branch, content = entry.get("gitBranch"), (entry.get("message") or {}).get("content")
    if not branch or not content:
        continue
    ts = entry.get("timestamp", "")[:16]
    first, last = seen.get(branch, [ts, ts])
    seen[branch] = [min(first, ts), max(last, ts)]
    if entry.get("type") == "user":
        for name in re.findall(r"<command-name>/?([\w:-]+)</command-name>", text_of(content)):
            if name in REVIEWS:
                stats[branch][name] += 1
                stats[branch][name + " (Diego)"] += 1
    elif entry.get("type") == "assistant" and isinstance(content, list):
        for c in content:
            if c.get("type") != "tool_use":
                continue
            name, args = c.get("name"), c.get("input") or {}
            if name == "Skill" and args.get("skill") in REVIEWS:
                stats[branch][args["skill"]] += 1
            elif name == "ReportFindings":
                stats[branch]["hallazgos"] += 1
            elif name == "Bash":
                for key, rx in COMMANDS.items():
                    if re.search(rx, args.get("command", "")):
                        stats[branch][key] += 1

if not seen:
    sys.exit("Sin transcripciones en: " + ", ".join(candidates))
print("Carpetas leídas: " + ", ".join(transcripts), file=sys.stderr)

if len(sys.argv) > 2:
    # Timeline of one branch: the reviews and what Diego was told in the main thread (not in subagents).
    events = []
    for entry in entries:
        content = (entry.get("message") or {}).get("content")
        if entry.get("gitBranch") != sys.argv[2] or not content:
            continue
        if entry.get("type") == "user":
            for name in re.findall(r"<command-name>/?([\w:-]+)</command-name>", text_of(content)):
                if name in REVIEWS:
                    events.append((entry["timestamp"][:19], "herramienta", f"/{name} (Diego)"))
        if entry.get("type") != "assistant" or not isinstance(content, list):
            continue
        where = "subagente" if entry.get("isSidechain") else "a Diego"
        for c in content:
            if c.get("type") == "tool_use" and c.get("name") in ("Skill", "Agent", "ReportFindings"):
                events.append((entry["timestamp"][:19], "herramienta", f"{c['name']} {(c.get('input') or {}).get('skill', '')}"))
            elif c.get("type") == "tool_use" and c.get("name") == "Bash" and re.search(COMMANDS["pr"], (c.get("input") or {}).get("command", "")):
                events.append((entry["timestamp"][:19], "herramienta", "gh pr create"))
            elif c.get("type") == "text" and re.search(r"revisi|review|hallazg|finding|seguridad|security|vulnerab", c["text"], re.I):
                events.append((entry["timestamp"][:19], where, c["text"][:400].replace("\n", " | ")))
    for event in sorted(events):
        print("\t".join(event))
    sys.exit()
print("rama\tprimera\túltima\t" + "\t".join(COLUMNS) + "\tescritas por Diego")
for branch in sorted(seen, key=lambda b: seen[b][0]):
    s = stats[branch]
    typed = ",".join(f"{r}={s[r + ' (Diego)']}" for r in REVIEWS if s[r + " (Diego)"])
    print("\t".join([branch, *seen[branch], *(str(s[c]) for c in COLUMNS), typed or "-"]))
