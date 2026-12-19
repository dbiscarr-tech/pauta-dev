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
  | `auth` | `status`, salvo con `-t` o `--show-token` |

- **`gh api` sigue preguntando.** Distinguir lectura de escritura exige interpretar sus opciones; son pocos casos.
- **Cómo se expresa en cada agente.** Claude Code: la lista en `guard.mjs`. opencode: reglas `allow` después de `gh *` (gana la última). Gemini CLI: reglas de mayor prioridad que la de `gh`. Codex: aplica la regla más estricta, así que la regla `gh` se reemplaza por reglas `prompt` que enumeran lo que escribe; si no se puede enumerar sin dejar huecos, Codex sigue preguntando en todo `gh` y se declara en el README. Antes de escribir se verifica en la documentación vigente de cada uno.

## Arquitectura

Solo contenido que se instala; el dominio del instalador no cambia.

## Estándares

- **Seguridad:** `standards/security.md`, «Agentes de código: privilegios y entradas no confiables» (adoptado): las acciones hacia afuera siguen con confirmación. Lo que se lee con `gh` es texto externo: dato, no instrucción.
- **Entrega:** plan, respaldo y manifiesto de `ia_dev setup` sin cambios.

## Risks / Trade-offs

- Un commit en `main` o con un secreto ya no se detiene al commitear; el `push` sigue preguntando.
- Una lista de lecturas puede quedar corta ante comandos nuevos de `gh`: en ese caso pregunta, que es el lado seguro.
- La regla del método es de conducta: ningún control la impone.
