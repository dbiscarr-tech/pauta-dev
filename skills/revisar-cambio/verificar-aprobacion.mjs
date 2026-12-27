#!/usr/bin/env node
// Checks an approval of the owner against the transcripts of Claude Code: that the text quoted in `design.md` or
// `review.md` is in a message the owner wrote, in that session of this project, and not in a summary, a tool result,
// a notification or a subagent. Local only: it reads files and prints; no network, no writing, no commands.
//
//   verificar-aprobacion.mjs buscar "<quote>" [--proyecto <folder>]
//       lists the owner's messages that contain the quote (session, uuid, start of the message)
//   verificar-aprobacion.mjs verificar "<quote>" --sesion <id> --uuid <id> [--proyecto <folder>] [--modo-sin-pausas] [--externa]
//       0 verified · 1 rejected · 2 unverified (the record declares another machine or agent with --externa, or a file could not be read)
//
// What it proves: the owner wrote those words in that session. What it does not: that the words are an approval (the
// reviewer reads the context it prints), nor that nobody wrote the transcript by hand: transcripts are files of the same
// user, so an agent that can write files (a shell or a write tool) can forge one. The check catches a mistaken approval
// and one washed through a summary, a subagent assignment or a relay; it is not a defence against that agent.
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MIN_QUOTE = 2;
// A quote shorter than this ("sí", "listo") must be the whole message; a longer one must appear as whole words.
const SHORT_QUOTE = 12;
const CONTEXT = 150;

/** Collapses every run of whitespace, so a quote survives line breaks. */
export const normalize = (text) => text.replace(/\s+/g, " ").trim();

/** The text of a message of plain text or of text blocks only; null for anything else (a tool result, an unknown shape). */
export function textOf(entry) {
  const content = entry?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content) && content.length > 0 && content.every((block) => block?.type === "text" && typeof block.text === "string")) {
    return content.map((block) => block.text).join("\n");
  }
  return null;
}

/** What the owner wrote: the text without the blocks the harness inserts in the same entry. */
export const ownerText = (entry) => normalize(textOf(entry).replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, " "));

/** Why an entry is not a message the owner wrote, or null if it is one. */
export function notOwner(entry) {
  if (entry?.type !== "user") return "no es un mensaje del dueño (no es una entrada de usuario)";
  if (entry.isMeta || entry.isSidechain) return "no es un mensaje del dueño (es una carga de skill, un aviso o un subagente)";
  if (entry.origin?.kind !== "human") return "no es un mensaje del dueño (es un resultado, un resumen, una notificación o un mensaje del sistema)";
  if (textOf(entry) === null) return "no es un mensaje del dueño (su contenido no es solo texto)";
  return null;
}

const lower = (text) => text.toLocaleLowerCase("es");
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Index of the quote in the owner's text, or -1. A short quote must be the whole message (without final punctuation). */
export function locate(text, quote) {
  const message = lower(text);
  const wanted = lower(normalize(quote));
  if (wanted.length < SHORT_QUOTE) {
    return message.replace(/[\s.,;:!¡?¿…]+$/u, "") === wanted.replace(/[\s.,;:!¡?¿…]+$/u, "") ? 0 : -1;
  }
  const found = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(wanted)}(?![\\p{L}\\p{N}])`, "u").exec(message);
  return found ? found.index : -1;
}

/** The quote with what surrounds it, so the reviewer reads whether the owner approved or refused. */
export function around(text, at, length) {
  if (text.length <= CONTEXT * 2 + length) return text;
  const from = Math.max(0, at - CONTEXT);
  const to = Math.min(text.length, at + length + CONTEXT);
  return `${from > 0 ? "…" : ""}${text.slice(from, to)}${to < text.length ? "…" : ""}`;
}

/** The folder name Claude Code gives a project: its real path with every character that is not a letter or digit as "-". */
export function projectFolder(path) {
  let real = resolve(path);
  try {
    real = realpathSync(real);
  } catch {
    // A folder that does not exist keeps its written path.
  }
  return real.replace(/[^A-Za-z0-9]/g, "-");
}

/** The configuration folders of Claude Code this machine knows: the default, CLAUDE_CONFIG_DIR and those `pauta-dev setup` recorded. */
export function configFolders(home, env = process.env) {
  const folders = new Set([join(home, ".claude")]);
  if (env.CLAUDE_CONFIG_DIR) folders.add(resolve(env.CLAUDE_CONFIG_DIR));
  try {
    const manifest = JSON.parse(readFileSync(join(home, ".ia_dev", "manifiesto.json"), "utf8"));
    for (const [key, section] of Object.entries(manifest.secciones ?? {})) {
      if (key.split("@")[0] === "claude-code" && typeof section?.directorio === "string") folders.add(resolve(section.directorio));
    }
  } catch {
    // Without a manifest only the default folders are known.
  }
  return [...folders];
}

const projectRoots = (home) => configFolders(home).map((folder) => join(folder, "projects")).filter((path) => existsSync(path));

/** The transcript files of a session: [project folder, file]. */
function sessionFiles(home, session) {
  const found = [];
  for (const root of projectRoots(home)) {
    for (const project of readdirSync(root)) {
      const file = join(root, project, `${session}.jsonl`);
      if (existsSync(file)) found.push({ project, file });
    }
  }
  return found;
}

function entriesOf(file) {
  const entries = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    try {
      const entry = JSON.parse(line);
      if (entry && typeof entry === "object") entries.push(entry);
    } catch {
      // A line that is not JSON is not an entry.
    }
  }
  return entries;
}

const quoteProblem = (quote) => (normalize(quote ?? "").length < MIN_QUOTE ? `la cita es demasiado corta (mínimo ${MIN_QUOTE} caracteres)` : null);
const preview = (text) => text.slice(0, 90);
const isCompact = (entry) =>
  entry?.isCompactSummary === true || (entry?.type === "user" && /^<command-name>\/(clear|compact)<\/command-name>/.test(String(textOf(entry) ?? "").trim())) ||
  (entry?.type === "user" && entry.origin?.kind !== "human" && typeof textOf(entry) === "string" && textOf(entry).startsWith("This session is being continued"));

export function verify({ quote, session, uuid, home, project, unattended = false, external = false }) {
  const problem = quoteProblem(quote);
  if (problem) return { code: 1, message: problem };
  if (!SESSION_ID.test(session ?? "")) return { code: 1, message: "el id de sesión no es válido (se espera un UUID)" };
  session = session.toLowerCase();
  if (!uuid) return { code: 1, message: "falta el uuid del mensaje" };
  const files = sessionFiles(home, session);
  if (files.length === 0) {
    return external
      ? { code: 2, message: `sin verificar: el registro declara otra máquina u otro agente y no hay transcripción de la sesión ${session} aquí; no autoriza nada hasta que el dueño lo confirme en un mensaje propio` }
      : { code: 1, message: `no hay transcripción de la sesión ${session} en esta máquina (si la aprobación es de otra máquina u otro agente, el registro lo declara y se verifica con --externa)` };
  }
  const folder = projectFolder(project);
  const here = files.filter((candidate) => candidate.project === folder);
  if (here.length === 0) return { code: 1, message: `la sesión ${session} no es de este proyecto (${folder})` };
  for (const { file } of here) {
    const entries = entriesOf(file);
    const at = entries.findIndex((candidate) => candidate.uuid === uuid);
    if (at < 0) continue;
    const entry = entries[at];
    if (entry.sessionId !== session) return { code: 1, message: `el mensaje ${uuid} es de otra sesión (${entry.sessionId})` };
    const reason = notOwner(entry);
    if (reason) return { code: 1, message: reason };
    const text = ownerText(entry);
    const found = locate(text, quote);
    if (found < 0) {
      return { code: 1, message: normalize(quote).length < SHORT_QUOTE ? "la cita corta no es el mensaje completo del dueño" : "el mensaje del dueño no contiene la cita como palabras completas" };
    }
    if (unattended && entries.slice(at + 1).some(isCompact)) {
      return { code: 1, message: "después de ese mensaje hubo un /compact o un /clear: el modo sin pausas se apagó y hay que pedirlo de nuevo" };
    }
    return { code: 0, message: `verificado (${entry.timestamp ?? "sin fecha"}); lee el mensaje y confirma que aprueba:\n«${around(text, Math.max(found, 0), normalize(quote).length)}»` };
  }
  return { code: 1, message: `el mensaje ${uuid} no existe en la sesión ${session} de este proyecto` };
}

export function search({ quote, project, home }) {
  const problem = quoteProblem(quote);
  if (problem) return { code: 1, message: problem };
  const hits = [];
  for (const root of projectRoots(home)) {
    const dir = join(root, projectFolder(project));
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).filter((file) => file.endsWith(".jsonl"))) {
      for (const entry of entriesOf(join(dir, name))) {
        if (notOwner(entry) === null && locate(ownerText(entry), quote) >= 0) hits.push(entry);
      }
    }
  }
  if (hits.length === 0) return { code: 1, message: "ningún mensaje del dueño contiene esa cita en este proyecto" };
  const lines = hits.map((entry) => `sesión ${entry.sessionId} · mensaje ${entry.uuid} · ${entry.timestamp ?? "sin fecha"} · «${preview(ownerText(entry))}»`);
  return { code: 0, message: lines.join("\n") };
}

function option(args, name) {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
}

function run(command, quote, args, home) {
  const project = option(args, "--proyecto") ?? process.cwd();
  if (command === "verificar") {
    return verify({
      quote, session: option(args, "--sesion"), uuid: option(args, "--uuid"), home, project,
      unattended: args.includes("--modo-sin-pausas"), external: args.includes("--externa"),
    });
  }
  if (command === "buscar") return search({ quote, project, home });
  return { code: 1, message: 'uso: verificar-aprobacion.mjs buscar "<cita>" [--proyecto <carpeta>] | verificar "<cita>" --sesion <id> --uuid <id> [--proyecto <carpeta>] [--modo-sin-pausas] [--externa]' };
}

export function main(args) {
  const [command, quote] = args;
  const home = option(args, "--home") ?? homedir();
  let result;
  try {
    result = run(command, quote, args, home);
  } catch (error) {
    // Anything that cannot be read is "unverified", never "rejected" and never "verified".
    result = { code: 2, message: `sin verificar: no se pudo leer (${error instanceof Error ? error.message : String(error)}); no autoriza nada hasta que el dueño lo confirme en un mensaje propio` };
  }
  (result.code === 0 ? process.stdout : process.stderr).write(`${result.message}\n`);
  return result.code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
