# Proposal

## Why

RQ-064 (#106): el hook de permisos de Claude Code lee algunas sustituciones de comandos y agrupaciones distinto que el shell, y lo que sigue puede quedar sin revisar. Comprobado el 2026-12-22 con `echo` en bash 3.2 y zsh 5.9: en cinco formas el hook no opina ante un `git push --force` que al menos un shell ejecutaría.

| Forma | Ejemplo | Ejecutan |
|---|---|---|
| `((` que son dos subshells | `((echo a); (CMD))` | bash, zsh |
| Comillas invertidas anidadas | ``echo `echo \`CMD\``` `` | bash, zsh |
| `case` dentro de `$( )` | `echo "$(case x in x) CMD;; esac)"` | zsh |
| Paréntesis dentro de `${…}` en `$( )` | `echo "$(true ${u#)}; CMD)"` | zsh |
| Comentario dentro de comillas invertidas | ``echo `true # x`; CMD`` | bash, zsh |

## What Changes

- El hook pide confirmación ante esas cinco formas y su familia.
- La lectura actual de la línea no cambia: la pregunta se suma al final, así que el hook solo puede preguntar o negar más (límite del issue).
- Se esperan preguntas nuevas en formas legítimas, sobre todo un `case` sin paréntesis de apertura dentro de `$( )`; se miden sobre los comandos reales antes de cerrar.
- Lo que la revisión halle además de esto y sea rebuscado se declara como límite en `standards/security.md`, no se persigue.

No se intenta leer como el shell las formas dudosas (mismo criterio de RQ-063).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `agent-permissions`: el hook pide confirmación ante una sustitución o agrupación que no puede leer con certeza.

## Impact

- `agentes/claude-code/permisos/hooks/guard.mjs` y `src/claude-permissions.test.ts`.
- `standards/security.md` (límites del hook).
- Necesidades: seguridad (agentes de código).
- Llega a cada equipo al reinstalar con `ia_dev setup`. Se publica junto con RQ-063 (su rama sale de la de RQ-063).
