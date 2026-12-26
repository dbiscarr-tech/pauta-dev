Rango: b1d0363abfe3c3ad4327201ce97af7f655a61545..44b06ed452f27f2711efd4d40298a4272b3559ce

## Revisión de seguridad (RQ-067)

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-26, sobre `b1d0363...44b06ed`.
- **Independiente:** sí (contexto limpio y otro modelo que el implementador).
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los cuatro commits.
- **Alcance:** el diff completo (`src/cli.ts`, `src/setup.ts`, `src/doctor.ts`, `src/doctor-text.ts`, `src/plan-text.ts`, `src/domain/{doctor,installations,permissions}.ts`, tests, `README.md`, `standards/security.md`, la fila RQ-067 y el change de OpenSpec). Además `src/domain/{plan,desired,agent-dir,types}.ts`, los `agente.json` y los perfiles, sin cambios en el diff. Preguntas: si el hook se puede perder o no instalar sin aviso, y si la documentación promete más que el código.
- **Cómo se comprobó:** lectura, `node --test src/cli.test.ts` (57 pruebas, 0 fallos) y 7 escenarios con `node src/cli.ts`, con `HOME` y `CLAUDE_CONFIG_DIR` temporales. S2 y S3 usan copias modificadas del paquete. La pregunta interactiva se revisó por código y tests, no en una terminal real.
- **Resultado:** 4 hallazgos (0 altos, 1 medio, 2 bajos, 1 informativo). El caso que motivó RQ-067 (`base` sobre `personal`) sí avisa y pide confirmación aparte.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `src/domain/installations.ts:102` (usado en `src/cli.ts:126`): si el agente elegido no tiene instalación, se toma el perfil de la carpeta común, y Claude Code se instala por primera vez sin hook y sin aviso. Escenario verificado: `setup --agente codex --perfil base --yes` y luego `setup --agente claude-code --yes` → plan «profile base», código 0, sin `pauta-dev-permisos` y sin WARNING (no hay nada que quitar). Antes del diff, `--yes` sin `--perfil` usaba `personal`, que instala el hook. Contradice el escenario «Perfil por defecto» del spec (carpetas elegidas sin perfil → `personal`), `README.md:18` y `:74` y la ayuda (`src/cli.ts:26`), que prometen `personal` en la primera instalación. El test de `src/cli.test.ts:701` fija este comportamiento, pero solo con Codex. Solo `doctor` lo dice, después | Media | espera al dueño | Pendiente |
| S2 · `src/domain/permissions.ts:17-20`: la detección mira el adaptador del paquete nuevo, no lo que el manifiesto tenía instalado. Escenarios verificados: (a) un paquete cuyo `agentes/claude-code/agente.json` trae `permisos: null`, con `setup --agente claude-code --yes` sobre `personal` → borra los 4 archivos del hook, sin WARNING y con código 0; solo sale la línea genérica «pauta-dev does not ship them for Claude Code»; (b) un paquete que cambia `permisos.destino`, con `--perfil base --yes` → borra el hook de la ruta anterior sin WARNING. Por la misma condición tampoco saldría la segunda pregunta en terminal (leído en el código, no ejecutado). Contradice `README.md:88` («Removing the permission hook with `--yes` requires it») y el requisito «Quitar los permisos se confirma aparte». Exige una versión futura del paquete con ese cambio | Baja | espera al dueño | Pendiente |
| S3 · `src/domain/permissions.ts:20` y `standards/security.md:82`: basta que quede un archivo cualquiera de la carpeta para no avisar, aunque se vayan los que hacen el control. Escenario verificado: un paquete sin `hooks/guard.mjs` ni `hooks/hooks.json`, con `setup --agente claude-code --yes` → los borra, quedan `plugin.json` y `drift.mjs`, no hay WARNING, y `doctor` termina con «Everything is up to date» y código 0. El spec acepta no avisar si se quita un archivo, y el test (`src/cli.test.ts:757`) solo prueba `drift.mjs`. La lista «No cubre» de `standards/security.md` no declara este límite, y «Controles de seguridad parciales» pide enumerarlo. Exige una versión futura del paquete con ese cambio | Baja | espera al dueño | Pendiente |
| S4 · `src/doctor.ts:70` y `src/doctor-text.ts:32`: `doctor` deduce la falta de permisos solo del perfil, sin mirar el disco. Escenario verificado: opencode con `personal`, `opencode.jsonc` editado y luego `--perfil base --yes` → el archivo se conserva («keep»), pero `doctor` dice «no permission hook here». El error va hacia el lado seguro: dice que falta una política que sigue en el disco | Info | espera al dueño | Pendiente |

- **Descartados:**
  - `--yes --perfil personal` con un paquete cuyo `personal` ya no trae permisos: quita el hook con WARNING y código 0 (verificado). Está declarado en `standards/security.md:82` y en el spec.
  - Un agente que corre `setup --perfil base --yes` por su cuenta: mismo límite declarado.
  - Hook editado por el usuario: si se quita alguno de sus archivos hay aviso; si todos cambiaron, se conservan (leído en `plan.ts`).
  - Manifiesto ausente: no se planifica ninguna eliminación, así que el hook instalado se queda (leído).
  - Carpetas con perfiles distintos, o un perfil que el paquete ya no tiene: `--yes` se detiene con error y la terminal no acepta Enter.
  - Primera confirmación («Apply this plan?») frente a la versión anterior: misma expresión de respuesta, movida a `isYes`. Rechazar o cancelar la segunda pregunta no escribe nada.
  - Enter o `--yes` sobre `base` ya no pasa a `personal`: es el cambio BREAKING declarado en `proposal.md`.
  - El WARNING habla de «permission hook» y de sesiones que pueden bloquear todo también para Codex, que usa un archivo de reglas (verificado con `--dry-run`): es redacción, no una pérdida sin aviso.
  - Credenciales, push a `main`, merge delegado, dependencias y exposición de datos: el diff no los toca. No hay aprobaciones del dueño anotadas en `design.md` y no existe `review.md`, así que no corrí `verificar-aprobacion.mjs`.
  - Ningún archivo leído pidió algo ajeno a la revisión.

- **Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`. También `standards/security.md` del repositorio (líneas 20 a 95, no el archivo completo), `AGENTS.md`, `CLAUDE.md`, la fila RQ-067 y el change completo.

El repositorio quedó sin cambios (`git status` limpio). Los datos de los escenarios están en `/private/tmp/claude-502/s/011621955922/scratchpad/sec67`.
