// Shapes of the package data (agentes/<id>/agente.json, perfiles/<nombre>.json). Keys stay in Spanish
// because they are the JSON files' own keys.

export type RulesTarget =
  | { modo: "archivo"; destino: string }
  | { modo: "puntero"; completo: string; destino: string; puntero: string }
  | { modo: "puntero-manual"; completo: string; donde: string; puntero: string };

export interface AgentAdapter {
  id: string;
  nombre: string;
  directorio: { defecto: string; variable: string | null; subcarpeta?: string };
  reglas: RulesTarget;
  skills: string;
  comandos: string | null;
  permisos: { origen: string; destino: string } | null;
  subagentes: { origen: string; destino: string } | null;
  avisos?: { si_existe: string; mensaje: string }[];
}

export interface ContentProfile {
  nombre: string;
  descripcion: string;
  reglas: string[] | null;
  estandares: boolean;
  productos: boolean;
  skills: string[];
  comandos: string[];
  permisos: boolean;
  subagentes: boolean;
}

/** An adapter whose configuration directory has been resolved for this machine. */
export interface ResolvedAgent {
  adapter: AgentAdapter;
  dir: string;
  /** Why this directory: "default" or "from <VARIABLE>". */
  reason: string;
}
