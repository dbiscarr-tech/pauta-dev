// Shared fixtures for the domain tests: a tiny package and adapters shaped like the real ones.
import { resolveAgentDir } from "./agent-dir.ts";
import type { AgentAdapter, ContentProfile, ResolvedAgent } from "./types.ts";

export const HOME = "/home/ana";
const encoder = new TextEncoder();

export function bytes(text: string): Uint8Array {
  return encoder.encode(text);
}

export function text(content: Uint8Array | undefined): string {
  return new TextDecoder().decode(content);
}

export const CONTENT: ReadonlyMap<string, Uint8Array> = new Map([
  ["global/CLAUDE.md", bytes("Reglas. Lee `~/.claude/standards/ui.md`.\n")],
  ["global/METODO.md", bytes("Metodo\n\n")],
  ["standards/ui.md", bytes("Interfaz\n")],
  ["products/saas.md", bytes("SaaS. Ver `~/.claude/standards/ui.md`.\n")],
  ["skills/revisar-cambio/SKILL.md", bytes("---\nname: revisar-cambio\n---\nVer `~/.claude/products/saas.md`.\n")],
  ["skills/auditar-normas/SKILL.md", bytes("---\nname: auditar-normas\n---\n")],
  ["skills/auditar-normas/sesiones.py", bytes("print('~/.claude/standards/')\n")],
  ["commands/document-feature.md", bytes("Comando\n")],
  ["agentes/opencode/opencode.jsonc", bytes("{}\n")],
]);

export const PERSONAL: ContentProfile = {
  nombre: "personal",
  descripcion: "",
  reglas: ["global/CLAUDE.md"],
  estandares: true,
  productos: true,
  skills: ["auditar-normas", "revisar-cambio"],
  comandos: ["document-feature"],
  permisos: true,
  subagentes: true,
};

export const BASE: ContentProfile = {
  nombre: "base",
  descripcion: "",
  reglas: null,
  estandares: true,
  productos: false,
  skills: ["revisar-cambio"],
  comandos: [],
  permisos: false,
  subagentes: false,
};

const POINTER = "Antes de cada tarea, lee y sigue las reglas globales de {completo}.";

export const ADAPTERS: Record<string, AgentAdapter> = {
  "claude-code": {
    id: "claude-code",
    nombre: "Claude Code",
    directorio: { defecto: "~/.claude", variable: "CLAUDE_CONFIG_DIR" },
    reglas: { modo: "archivo", destino: "{dir}/CLAUDE.md" },
    skills: "{dir}/skills",
    comandos: "{dir}/commands",
    permisos: null,
    subagentes: null,
  },
  opencode: {
    id: "opencode",
    nombre: "opencode",
    directorio: { defecto: "~/.config/opencode", variable: null },
    reglas: { modo: "archivo", destino: "{dir}/AGENTS.md" },
    skills: "{dir}/skills",
    comandos: null,
    permisos: { origen: "opencode.jsonc", destino: "{dir}/opencode.jsonc" },
    subagentes: null,
  },
  codex: {
    id: "codex",
    nombre: "Codex",
    directorio: { defecto: "~/.codex", variable: "CODEX_HOME" },
    reglas: { modo: "archivo", destino: "{dir}/AGENTS.md" },
    skills: "~/.agents/skills",
    comandos: null,
    permisos: null,
    subagentes: null,
    avisos: [{ si_existe: "{dir}/AGENTS.override.md", mensaje: "Codex: AGENTS.override.md tapa a AGENTS.md." }],
  },
  "otro-agents": {
    id: "otro-agents",
    nombre: "Otro que usa ~/.agents",
    directorio: { defecto: "~/.otro", variable: null },
    reglas: { modo: "archivo", destino: "{dir}/AGENTS.md" },
    skills: "~/.agents/skills",
    comandos: null,
    permisos: null,
    subagentes: null,
  },
  cursor: {
    id: "cursor",
    nombre: "Cursor",
    directorio: { defecto: "~/.cursor", variable: null },
    reglas: { modo: "puntero-manual", completo: "{dir}/ia_dev/AGENTS.md", donde: "Customize → Rules", puntero: POINTER },
    skills: "{dir}/skills",
    comandos: null,
    permisos: null,
    subagentes: null,
  },
  windsurf: {
    id: "windsurf",
    nombre: "Windsurf",
    directorio: { defecto: "~/.codeium/windsurf", variable: null },
    reglas: {
      modo: "puntero",
      completo: "{dir}/ia_dev/AGENTS.md",
      destino: "{dir}/memories/global_rules.md",
      puntero: POINTER,
    },
    skills: "{dir}/skills",
    comandos: null,
    permisos: null,
    subagentes: null,
  },
};

export function agents(ids: string[], env: Record<string, string> = {}): ResolvedAgent[] {
  return ids.map((id) => {
    const adapter = ADAPTERS[id];
    if (!adapter) throw new Error(`unknown test adapter ${id}`);
    return resolveAgentDir(adapter, env, HOME);
  });
}
