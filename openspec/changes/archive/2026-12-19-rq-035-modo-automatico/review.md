# Revisiones de RQ-035

Registro de las revisiones del change y de la decisión sobre cada hallazgo. El modo automático no está activado en este change.

## 1. Revisión de código

- **Quién:** subagente de Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...fedb6af`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** hook, método, `/revisar-cambio`, README, GUIA, tests y delta de spec contra las specs vivas.
- **Resultado:** 8 hallazgos (3 altos, 2 medios, 3 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `guard.mjs` (`judgeFind`) pierde la marca de sustitución. Escenario: `find . -maxdepth 0 -exec git push origin "feat/a$(echo :main)" \;` no pregunta y empuja a `main` | Alta | espera al dueño | Corregido: opción A del dueño (2026-12-19), la excepción solo vale para la línea entera y literal; casos en `src/claude-permissions.test.ts` |
| C2 · `guard.mjs` no decodifica los escapes de `$'…'`. Escenario: `git push origin feat/a$'\x3amain'` no pregunta y empuja a `main` | Alta | espera al dueño | Corregido: opción A del dueño (2026-12-19), la excepción solo vale para la línea entera y literal; casos en `src/claude-permissions.test.ts` |
| C3 · `guard.mjs` corta el comando en `> >(…)`. Escenario: `git push origin feat/x > >(tee log) main` no pregunta y empuja también `main` | Alta | espera al dueño | Corregido: opción A del dueño (2026-12-19), la excepción solo vale para la línea entera y literal; casos en `src/claude-permissions.test.ts` |
| C4 · `global/CLAUDE.md:13` sigue diciendo que toda la seguridad espera. Escenario: modo activo, dos reglas opuestas | Media | delegable | Corregido (delegado): excepción en `global/CLAUDE.md`, commit b673731 |
| C5 · Specs vivas sin modificar contradicen el modo. Escenario: al archivar, la spec exige preguntar y no preguntar | Media | delegable | Corregido (delegado): delta de spec ampliado, commit b673731 |
| C6 · `revisar-cambio` «Consolidar» dice que la fila S espera, sin excepción del modo | Baja | delegable | Corregido (delegado): «Consolidar» nombra la excepción, commit b673731 |
| C7 · `guard.mjs`: `-o:feat/y` pasa como referencia. Escenario: `git push origin feat/x -o:feat/y` no pregunta | Baja | delegable | Corregido (delegado): una opción no pasa como referencia, con test, commit b673731 |
| C8 · `content.test.ts` no ancla toda la lista de lo crítico. Escenario: quitar «touching production» deja el test en verde | Baja | delegable | Corregido (delegado): anclas de la lista completa, commit b673731 |

Verificación tras C4 a C8: `npm run check` 266/266 y `openspec validate --all --strict` 17/17.

- **Descartados:** `push.default`, `pushurl` y `GIT_CONFIG_*` (límites declarados; ver S1); `env -S`, `sh -c` y alias (ya no se veían); `git push origin main:feat/x` (destino permitido por el design); `--force` y `+ref` siguen negados.

## 2. Revisión de seguridad

- **Quién:** subagente de Claude Code (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...fedb6af`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** diff completo, el hook con unas 30 líneas de comando, los workflows y las reglas del modo automático.
- **Resultado:** 2 hallazgos (1 bajo, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `guard.mjs` deja redirigir `origin` sin preguntar. Escenario: `git remote set-url origin <url> && git push origin feat/x`, o variables `GIT_CONFIG_*`/`GIT_DIR` delante: el código va a otro servidor. El README subestima el alcance | Baja | espera al dueño | Corregido: opción A del dueño (2026-12-19), la excepción solo vale para la línea entera y literal; casos en `src/claude-permissions.test.ts` |
| S2 · `guard.mjs` no mira el origen de la referencia. Escenario: `git push origin refs/tags/v1:feat/x` crea una etiqueta, no una rama | Info | espera al dueño | Corregido: opción A del dueño (2026-12-19), la excepción solo vale para la línea entera y literal; casos en `src/claude-permissions.test.ts` |

- **Descartados:** ningún workflow se dispara con ramas `feat/` o `fix/`; las reglas del modo no exceden lo decidido; `git -C` a otro repositorio está declarado.

Verificación tras C1 a C3, S1 y S2: `npm run check` en verde. La corrección no pasó por una segunda revisión.
