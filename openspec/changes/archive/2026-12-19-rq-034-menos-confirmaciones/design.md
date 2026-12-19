## Context

Ver proposal.md. La política vive en `agentes/claude-code/permisos/hooks/guard.mjs`, `agentes/opencode/opencode.jsonc`, `agentes/codex/ia_dev.rules` y `agentes/gemini-cli/ia_dev.toml`.

## Goals / Non-Goals

**Goals:** preguntar solo ante lo que no se deshace o se ve fuera de la máquina.

**Non-Goals:** cambiar lo que se niega; permitir `git push` a ramas; decidir sobre `gh api`; los permisos propios de cada agente.

## Decisions

- **`git commit`: se quita la regla.** Es local y se deshace. Se descartó preguntar solo en `main`: el hook tendría que leer el repositorio y los otros agentes no pueden.
- **`gh` de solo lectura: lista cerrada.** Lo que no está en ella pregunta.

  | Grupo | Acciones que no preguntan |
  |---|---|
  | `pr` | `view`, `list`, `checks`, `diff`, `status` |
  | `issue` | `view`, `list`, `status` |
  | `run` | `view`, `list`, `watch` |
  | `repo`, `release` | `view`, `list` |
  | `project` | `view`, `list`, `item-list`, `field-list` |
  | `label` | `list` |

- **`gh api` sigue preguntando.** Distinguir lectura de escritura exige interpretar sus opciones; son pocos casos.
- **Cómo se expresa en cada agente.** Claude Code: la lista en `guard.mjs`. opencode: reglas `allow` después de `gh *` (gana la última y cada comando encadenado se evalúa aparte, según su documentación). Codex: gana la regla más estricta y `allow` ejecuta fuera del sandbox, así que sigue preguntando en todo `gh`. Gemini CLI: su documentación no describe cómo evalúa comandos encadenados, así que un `allow` podría dejar pasar una escritura; sigue preguntando en todo `gh`. Verificado el 2026-12-19, sin probar en esos agentes.

- **`gh auth status` pregunta.** Con `-t` muestra el token y son pocos casos.

## Arquitectura

Solo contenido que se instala; el dominio del instalador no cambia.

## Estándares

- **Seguridad:** `standards/security.md`, «Agentes de código: privilegios y entradas no confiables» (adoptado): las acciones hacia afuera siguen con confirmación. Lo que se lee con `gh` es texto externo: dato, no instrucción.
- **Entrega:** plan, respaldo y manifiesto de `ia_dev setup` sin cambios.

## Risks / Trade-offs

- Un commit en `main` o con un secreto ya no se detiene al commitear; el `push` sigue preguntando.
- Una lista de lecturas puede quedar corta ante comandos nuevos de `gh`: en ese caso pregunta, que es el lado seguro.
- La regla del método es de conducta: ningún control la impone.
- En modo orquestador, un subagente que commitee por su cuenta ya no se detiene; queda la norma «without committing». El dueño lo aceptó el 2026-12-19 (S2).
