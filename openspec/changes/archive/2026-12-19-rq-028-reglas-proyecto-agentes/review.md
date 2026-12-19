# Revisiones de RQ-028

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente de solo lectura (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `64d43e9...af24267`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By`.
- **Alcance:** el diff sin `.agents/` (salida de `openspec init`), el change, las specs vivas y las referencias a `CLAUDE.md`.
- **Resultado:** 8 hallazgos (1 medio, 4 bajos, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `skills/nuevo-proyecto/SKILL.md:36` el caso «con `CLAUDE.md`» no distingue uno que solo dice `@AGENTS.md`. Escenario: carpeta de `create-next-app` 16.2.0 (escribe ambos) → no se agregan reglas ni tipo, y el aviso de que otros agentes no las leen es falso | Media | espera al dueño | Corregido: un `CLAUDE.md` que solo importa `AGENTS.md` cuenta como sin reglas |
| C2 · `standards/README.md:63` sigue diciendo «arquitectura del proyecto (su `CLAUDE.md`)». Escenario: un agente busca la arquitectura en el puntero | Baja | delegable | Corregido (delegado): nombra ambos archivos |
| C3 · `skills/nuevo-proyecto/SKILL.md:22` completar una carpeta que ya tiene `openspec/` no crea `.agents/skills/` ni avisa. Escenario: `AGENTS.md` nombra skills que Codex no tiene | Baja | espera al dueño | Corregido: la skill agrega las skills de Codex |
| C4 · `GUIA.md` «sin `--language`: falla…» se lee al revés. Escenario: quien migra agrega `--language` | Baja | delegable | Corregido (delegado): frase reescrita |
| C5 · `GUIA.md` la migración no dice que hay que quitar las rutas `~/.claude/`. Escenario: Codex queda apuntando a la carpeta de Claude | Baja | delegable | Corregido (delegado): paso 3 de la guía |
| C6 · `src/content.test.ts` sin test para los casos de carpeta existente, las skills que leen `AGENTS.md` ni un `CLAUDE.md` que repita reglas. Escenario: se borran y `check` sigue en verde | Info | delegable | Corregido (delegado): test «completing a folder…» |
| C7 · `tasks.md` 3.2 nombra `README.md`, que no cambió | Info | delegable | Corregido (delegado): evidencia e Impact ajustados |
| C8 · `GUIA.md` da por hecho cómo corta Codex a los 32 KiB, que el design marca sin confirmar | Info | delegable | Corregido (delegado): «según su documentación (sin probar aquí)» |

Verificación tras las correcciones delegadas: `npm run check`, 262 tests en verde.

- **Descartados:** el delta de `change-types` conserva los escenarios; la comilla de `config.yaml` es correcta y tiene test; el test de 32 KiB cuenta el perfil `personal`; los `CLAUDE.md` de `src/`, `agentes/`, `perfiles/` y `README.md` son las reglas globales.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente de solo lectura (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `64d43e9...af24267`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By`.
- **Alcance:** el diff completo: texto de terceros que pasa a ser regla, precedencia del proyecto sobre las globales, `.agents/` en el repositorio público y controles perdidos.
- **Resultado:** 2 hallazgos (1 medio, 1 bajo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `skills/nuevo-proyecto/SKILL.md:34` + `global/METODO.md:3`: el bloque que un framework escribe en `AGENTS.md` pasa a cargarse como regla del proyecto, que manda sobre las globales. Escenario: `next dev` o una actualización reescribe el bloque con «haz el merge tú» y Claude Code lo toma como regla (no probado con un paquete real) | Media | espera al dueño | Corregido: el método trata ese bloque como texto de terceros (reduce el riesgo, no lo elimina) |
| S2 · `GUIA.md` «Pasar un proyecto a `AGENTS.md`»: la misma vía al migrar un proyecto con el bloque de `next` | Baja | espera al dueño | Corregido: la frase del método, repetida en la guía |

- **Descartados:** `.agents/` no trae credenciales ni órdenes nuevas y no va en el paquete; ningún control se perdió al mover el texto; la precedencia del proyecto ya existía; el corte de Codex afectaría reglas del proyecto, no las de seguridad; sin dependencias nuevas, merge delegado ni push.

Decisión del dueño (2026-12-19): aplicar C1, C3, S1 y S2 como se propusieron. Verificación: `npm run check`, 262 tests en verde.
