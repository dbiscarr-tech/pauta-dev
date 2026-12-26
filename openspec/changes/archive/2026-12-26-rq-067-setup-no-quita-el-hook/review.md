# Revisiones de RQ-067

Registro de las revisiones del change y de la decisión sobre cada hallazgo. El detalle de cada lente está en `review-raw/`.

## 1. Revisión de código

- **Quién:** Claude Code, subagente revisor (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-26, sobre `b1d0363abfe3c3ad4327201ce97af7f655a61545...44b06ed452f27f2711efd4d40298a4272b3559ce`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** el diff del rango, quién llama al código cambiado y la spec viva de `setup-profiles`.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`.
- **Resultado:** 3 hallazgos (0 altos, 1 medio, 1 bajo, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · (duplica S1) `src/domain/installations.ts:99-103` (y `src/setup.ts:59-63`): si las carpetas elegidas no tienen perfil, se toma el de la sección compartida y no `personal`. Contradice el escenario «Perfil por defecto» del delta (`specs/setup-profiles/spec.md`: «las carpetas elegidas no tienen ninguno instalado → se usa `personal`»). Además, la sección compartida guarda el perfil de la última corrida, no el de «lo que hay». Escenario reproducido: Claude Code con `personal`, luego opencode con `base`, luego `setup --agente codex` propone `base`; con `--yes`, Codex queda sin permisos y sin aviso, porque no se quita nada (con el código anterior era `personal`). El test «a new agent follows the profile of the shared folder» fija la conducta contraria a la spec; `design.md` no define la regla. | Media | espera al dueño | Corregido junto con S1 (`ca436fe`) (decisión de Diego, 2026-12-26) |
| C2 · `src/plan-text.ts:82-88` y `src/doctor-text.ts:32`: el aviso habla de «permission hook» y de que las sesiones «may block every command» también para Codex, Gemini CLI y opencode, que no tienen hook sino un archivo de reglas o políticas. La segunda pregunta (`src/cli.ts`, «Remove the permission hook?») y el mensaje de rechazo con `--yes` dicen lo mismo. Escenario reproducido: Codex de `personal` a `base` con `--dry-run` muestra «WITHOUT the permission hook … may block every command», y lo que se quita es `rules/ia_dev.rules`. Los tests solo cubren Claude Code. | Baja | delegable | Corregido (delegado): el aviso, la pregunta y `doctor` hablan de «permisos» y el bloqueo se atribuye solo a Claude Code (`48a0ec1`) |
| C3 · `src/cli.ts:126`: la rama «el perfil instalado ya no está en el paquete» (no propone ninguno; con `--yes` termina con código 1) no tiene test ni escenario en la spec. Escenario: un manifiesto con `perfil: "equipo"`. Leído en el código, se comporta como dice su comentario. | Info | delegable | Corregido (delegado): test «an installed profile the package no longer has…» y escenario en el delta (`48a0ec1`) |

- **Descartados:** ver `review-raw/1-codigo.md`; entre ellos, el hook editado a mano, el agente bloqueado y el orden de `--dry-run` y las confirmaciones.
- **Verificación tras la corrección:** `npm run check` en verde, 371 pruebas (`48a0ec1`).

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente revisor (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-26, sobre `b1d0363abfe3c3ad4327201ce97af7f655a61545...44b06ed452f27f2711efd4d40298a4272b3559ce`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** el diff completo: si el hook se puede perder o no instalar sin aviso y si la documentación promete más que el código.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`.
- **Resultado:** 4 hallazgos (0 altos, 1 medio, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · (duplica C1) `src/domain/installations.ts:102` (usado en `src/cli.ts:126`): si el agente elegido no tiene instalación, se toma el perfil de la carpeta común, y Claude Code se instala por primera vez sin hook y sin aviso. Escenario verificado: `setup --agente codex --perfil base --yes` y luego `setup --agente claude-code --yes` → plan «profile base», código 0, sin `pauta-dev-permisos` y sin WARNING (no hay nada que quitar). Antes del diff, `--yes` sin `--perfil` usaba `personal`, que instala el hook. Contradice el escenario «Perfil por defecto» del spec (carpetas elegidas sin perfil → `personal`), `README.md:18` y `:74` y la ayuda (`src/cli.ts:26`), que prometen `personal` en la primera instalación. El test de `src/cli.test.ts:701` fija este comportamiento, pero solo con Codex. Solo `doctor` lo dice, después | Media | espera al dueño | Corregido: un agente sin instalación cuenta como `personal` (`ca436fe`) (decisión de Diego, 2026-12-26) |
| S2 · `src/domain/permissions.ts:17-20`: la detección mira el adaptador del paquete nuevo, no lo que el manifiesto tenía instalado. Escenarios verificados: (a) un paquete cuyo `agentes/claude-code/agente.json` trae `permisos: null`, con `setup --agente claude-code --yes` sobre `personal` → borra los 4 archivos del hook, sin WARNING y con código 0; solo sale la línea genérica «pauta-dev does not ship them for Claude Code»; (b) un paquete que cambia `permisos.destino`, con `--perfil base --yes` → borra el hook de la ruta anterior sin WARNING. Por la misma condición tampoco saldría la segunda pregunta en terminal (leído en el código, no ejecutado). Contradice `README.md:88` («Removing the permission hook with `--yes` requires it») y el requisito «Quitar los permisos se confirma aparte». Exige una versión futura del paquete con ese cambio | Baja | espera al dueño | Se deja como está: límite declarado en `standards/security.md` (`ca436fe`) (decisión de Diego, 2026-12-26) |
| S3 · `src/domain/permissions.ts:20` y `standards/security.md:82`: basta que quede un archivo cualquiera de la carpeta para no avisar, aunque se vayan los que hacen el control. Escenario verificado: un paquete sin `hooks/guard.mjs` ni `hooks/hooks.json`, con `setup --agente claude-code --yes` → los borra, quedan `plugin.json` y `drift.mjs`, no hay WARNING, y `doctor` termina con «Everything is up to date» y código 0. El spec acepta no avisar si se quita un archivo, y el test (`src/cli.test.ts:757`) solo prueba `drift.mjs`. La lista «No cubre» de `standards/security.md` no declara este límite, y «Controles de seguridad parciales» pide enumerarlo. Exige una versión futura del paquete con ese cambio | Baja | espera al dueño | Se deja como está: límite declarado en `standards/security.md` (`ca436fe`) (decisión de Diego, 2026-12-26) |
| S4 · `src/doctor.ts:70` y `src/doctor-text.ts:32`: `doctor` deduce la falta de permisos solo del perfil, sin mirar el disco. Escenario verificado: opencode con `personal`, `opencode.jsonc` editado y luego `--perfil base --yes` → el archivo se conserva («keep»), pero `doctor` dice «no permission hook here». El error va hacia el lado seguro: dice que falta una política que sigue en el disco | Info | espera al dueño | Corregido: `doctor` dice que el perfil no instala permisos (`ca436fe`) (decisión de Diego, 2026-12-26) |

- **Descartados:** ver `review-raw/2-seguridad.md`; entre ellos, `--yes` con `--perfil` nombrado (límite declarado), el manifiesto ausente y las carpetas con perfiles distintos.
- **Verificación tras las decisiones:** `npm run check` en verde, 372 pruebas (`ca436fe`). Las correcciones de S1 y S4 no pasaron por una segunda ronda de revisión.
