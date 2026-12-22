#!/usr/bin/env node
// Checks an approval of the owner against the transcripts of Claude Code: that the text quoted in `design.md` or
// `review.md` is in a message the owner wrote, in that session, and not in a summary, a tool result, a notification or
// a subagent. Local only: it reads files and prints; no network, no writing, no commands.
//
//   verificar-aprobacion.mjs buscar "<quote>" [--proyecto <folder>]       lists the owner's messages that contain it
//   verificar-aprobacion.mjs verificar "<quote>" --sesion <id> --uuid <id>  0 verified, 1 rejected, 2 no transcript
//
// Limit: transcripts are files of the same user; this catches a mistaken or laundered approval (a summary, a relay),
// not an agent with a shell that writes entries by hand.
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SESSION_ID = /^[0-9a-f-]{8,64}$/i;
const MIN_QUOTE = 2;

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

/** Why an entry is not a message the owner wrote, or null if it is one. */
export function notOwner(entry) {
  if (entry?.type !== "user") return "no es un mensaje del dueño (no es una entrada de usuario)";
  if (entry.isMeta || entry.isSidechain) return "no es un mensaje del dueño (es una carga de skill, un aviso o un subagente)";
  if (entry.origin?.kind !== "human") return "no es un mensaje del dueño (es un resultado, un resumen, una notificación o un mensaje del sistema)";
  if (textOf(entry) === null) return "no es un mensaje del dueño (su contenido no es solo texto)";
  return null;
}

/** The folders of configuration of Claude Code that hold transcripts: ~/.claude, ~/.claude-personal and the like. */
export function projectRoots(home) {
  let names = [];
  try {
    names = readdirSync(home);
  } catch {
    return [];
  }
  return names.filter((name) => /^\.claude/.test(name)).map((name) => join(home, name, "projects")).filter((path) => existsSync(path));
}

/** Every transcript file of a session, in every configuration folder. */
function sessionFiles(home, session) {
  const found = [];
  for (const root of projectRoots(home)) {
    let projects = [];
    try {
      projects = readdirSync(root);
    } catch {
      continue;
    }
    for (const project of projects) {
      const file = join(root, project, `${session}.jsonl`);
      if (existsSync(file)) found.push(file);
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
const preview = (text) => normalize(text).slice(0, 90);

export function verify({ quote, session, uuid, home }) {
  const problem = quoteProblem(quote);
  if (problem) return { code: 1, message: problem };
  if (!SESSION_ID.test(session ?? "")) return { code: 1, message: "el id de sesión no es válido" };
  session = session.toLowerCase();
  if (!uuid) return { code: 1, message: "falta el uuid del mensaje" };
  const files = sessionFiles(home, session);
  if (files.length === 0) return { code: 2, message: `sin verificar: no hay transcripción de la sesión ${session}` };
  const entry = files.flatMap(entriesOf).find((candidate) => candidate.uuid === uuid);
  if (!entry) return { code: 1, message: `el mensaje ${uuid} no existe en la sesión ${session}` };
  if (entry.sessionId !== session) return { code: 1, message: `el mensaje ${uuid} es de otra sesión (${entry.sessionId})` };
  const reason = notOwner(entry);
  if (reason) return { code: 1, message: reason };
  const text = textOf(entry);
  if (!normalize(text).includes(normalize(quote))) return { code: 1, message: "el mensaje del dueño no contiene la cita" };
  return { code: 0, message: `verificado: «${preview(text)}» (${entry.timestamp ?? "sin fecha"})` };
}

/** The folder name Claude Code gives a project: its path with every character that is not a letter or digit as "-". */
export function projectFolder(path) {
  let real = resolve(path);
  try {
    real = realpathSync(real);
  } catch {
    // A folder that does not exist keeps its written path.
  }
  return real.replace(/[^A-Za-z0-9]/g, "-");
}

export function search({ quote, project, home }) {
  const problem = quoteProblem(quote);
  if (problem) return { code: 1, message: problem };
  const wanted = normalize(quote);
  const hits = [];
  for (const root of projectRoots(home)) {
    const dir = join(root, projectFolder(project));
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).filter((file) => file.endsWith(".jsonl"))) {
      for (const entry of entriesOf(join(dir, name))) {
        if (notOwner(entry) === null && normalize(textOf(entry)).includes(wanted)) hits.push(entry);
      }
    }
  }
  if (hits.length === 0) return { code: 1, message: "ningún mensaje del dueño contiene esa cita en este proyecto" };
  const lines = hits.map((entry) => `sesión ${entry.sessionId} · mensaje ${entry.uuid} · ${entry.timestamp ?? "sin fecha"} · «${preview(textOf(entry))}»`);
  return { code: 0, message: lines.join("\n") };
}

function option(args, name) {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
}

export function main(args) {
  const [command, quote] = args;
  const home = option(args, "--home") ?? homedir();
  let result;
  try {
    result = run(command, quote, args, home);
  } catch (error) {
    // Anything that cannot be read is "unverified", never "rejected" and never "verified".
    result = { code: 2, message: `sin verificar: no se pudo leer (${error instanceof Error ? error.message : String(error)})` };
  }
  (result.code === 0 ? process.stdout : process.stderr).write(`${result.message}\n`);
  return result.code;
}

function run(command, quote, args, home) {
  return (
    command === "verificar"
      ? verify({ quote, session: option(args, "--sesion"), uuid: option(args, "--uuid"), home })
      : command === "buscar"
        ? search({ quote, project: option(args, "--proyecto") ?? process.cwd(), home })
        : { code: 1, message: 'uso: verificar-aprobacion.mjs buscar "<cita>" [--proyecto <carpeta>] | verificar "<cita>" --sesion <id> --uuid <id>' }
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
