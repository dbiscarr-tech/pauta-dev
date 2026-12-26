Rango: b1d0363abfe3c3ad4327201ce97af7f655a61545..44b06ed452f27f2711efd4d40298a4272b3559ce

**Modelo que responde:** `claude-sonnet-5-6` (Sonnet 5.6).

**Alcance:**
- `src/cli.ts`, `src/setup.ts`, `src/plan-text.ts`, `src/doctor.ts`, `src/doctor-text.ts`.
- `src/domain/{doctor,installations,permissions}.ts` y `src/cli.test.ts`.
- `README.md`, `standards/security.md` y el change `rq-067` (proposal, design, specs, tasks).
- Contrastado con `plan.ts`, `desired.ts`, `agent-dir.ts`, `agentes/*/agente.json`, `perfiles/*.json` y la spec viva de `setup-profiles`.
- Comprobado: `node --test src/cli.test.ts` da 57 de 57; dos escenarios reproducidos con la CLI en `HOME` y `CLAUDE_CONFIG_DIR` temporales del scratchpad. No corrí `npm run check` completo. El árbol quedó sin cambios.

**Hallazgos** (3: 1 medio, 2 informativos o bajos)

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `src/domain/installations.ts:99-103` (y `src/setup.ts:59-63`): si las carpetas elegidas no tienen perfil, se toma el de la sección compartida y no `personal`. Contradice el escenario «Perfil por defecto» del delta (`specs/setup-profiles/spec.md`: «las carpetas elegidas no tienen ninguno instalado → se usa `personal`»). Además, la sección compartida guarda el perfil de la última corrida, no el de «lo que hay». Escenario reproducido: Claude Code con `personal`, luego opencode con `base`, luego `setup --agente codex` propone `base`; con `--yes`, Codex queda sin permisos y sin aviso, porque no se quita nada (con el código anterior era `personal`). El test «a new agent follows the profile of the shared folder» fija la conducta contraria a la spec; `design.md` no define la regla. | Media | espera al dueño | Pendiente |
| C2 · `src/plan-text.ts:82-88` y `src/doctor-text.ts:32`: el aviso habla de «permission hook» y de que las sesiones «may block every command» también para Codex, Gemini CLI y opencode, que no tienen hook sino un archivo de reglas o políticas. La segunda pregunta (`src/cli.ts`, «Remove the permission hook?») y el mensaje de rechazo con `--yes` dicen lo mismo. Escenario reproducido: Codex de `personal` a `base` con `--dry-run` muestra «WITHOUT the permission hook … may block every command», y lo que se quita es `rules/ia_dev.rules`. Los tests solo cubren Claude Code. | Baja | delegable | Pendiente |
| C3 · `src/cli.ts:126`: la rama «el perfil instalado ya no está en el paquete» (no propone ninguno; con `--yes` termina con código 1) no tiene test ni escenario en la spec. Escenario: un manifiesto con `perfil: "equipo"`. Leído en el código, se comporta como dice su comentario. | Info | delegable | Pendiente |

**Descartados:**
- Hook con archivos editados por el usuario: quedan como «conservar». Si se quita alguno de los demás, hay aviso, y es correcto porque el hook queda incompleto. Si todos están editados no hay aviso, y el hook sigue en disco.
- Agente bloqueado: sus operaciones «quitar» se filtran del plan y no hay aviso falso.
- Falso positivo por prefijo en `agentsLosingPermissions`: compara `target` o `target + "/"`.
- Orden entre `--dry-run`, `hasChanges` y las confirmaciones: el aviso sale también con `--dry-run`. Rechazar o cancelar la segunda pregunta no escribe nada.
- `chooseProfile` sin la guarda `!io.interactive`: ahora se llama solo con terminal y sin `--yes`.
- `readManifest` lanza `UserError`: se captura igual que antes.
- Delta MODIFIED «Perfil de contenido»: conserva todos los escenarios de la spec viva; solo cambia «Perfil por defecto», a propósito.
- `doctor` con carpeta desaparecida: el `continue` va antes del aviso nuevo, y el aviso no altera el código de salida.
- RQ-067 sigue en 📋 y las tareas 3.3 y 3.5 a 3.7 están sin marcar: es lo esperado antes del cierre.

**Anexos leídos:**
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-codigo.md`
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`

No abrí `~/.claude-personal/standards/method-change-types.md`. El cambio es de código con `npm run check` como gate, y la tabla de tipos no afecta a estos hallazgos. No vi en el diff ni en los archivos leídos instrucciones ajenas a la revisión.
