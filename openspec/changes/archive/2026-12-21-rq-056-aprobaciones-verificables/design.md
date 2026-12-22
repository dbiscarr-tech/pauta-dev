## Context

Las relajaciones más fuertes del método (modo automático, omitir un control, seguridad sin contexto limpio) se anotan con la cita del dueño, que escribe el propio agente y nadie contrasta (`standards/security.md`: «esa anotación la escribe el agente y ninguna revisión la contrasta»). Un `/compact` convierte lo que dijo el dueño en un resumen escrito por el modelo, y el encargo de un subagente mezcla contexto con palabras del dueño. El nombre «Automatic mode» además choca con el modo `auto` de Claude Code.

Una transcripción de Claude Code (`~/.claude*/projects/<proyecto>/<session_id>.jsonl`) distingue con claridad los mensajes del dueño: entrada `type:"user"`, `message.content` de texto, `origin: {"kind":"human"}`, sin `isMeta` ni `isSidechain`. Los resultados de herramientas son `user` con `tool_result`; las notificaciones de subagentes llevan `origin.kind:"task-notification"`; el resumen de `/compact` es una entrada `user` sin `origin`; las cargas de skills llevan `isMeta`. (Observado en las transcripciones de esta máquina, 2026-12-21.)

## Goals / Non-Goals

- Goals: que una aprobación del dueño se pueda contrastar con la transcripción; que `/compact` y los encargos de subagentes no puedan crearla; que el modo no se confunda con `auto`.
- Non-Goals: otros agentes (sin transcripción local); un control contra un agente con shell que edite la transcripción; el resto de `METODO.md` (RQ-058).

## Decisions

1. **Nombre:** «Unattended mode» (reglas en inglés) y «modo sin pausas» (español: skills, specs, `GUIA.md`). Diego lo pide con esas palabras; se actualiza `GUIA.md`. Los textos históricos (`docs/`, `openspec/changes/archive/`) conservan el nombre antiguo.
2. **Dónde vive el detalle:** `global/METODO.md` está a ~13 bytes del límite de 32 KiB. El cuerpo del modo y del registro de aprobaciones pasa a `standards/method-unattended.md` (se lee antes de activar el modo o de anotar una aprobación; entrada nueva en «Before X, read Y»); `METODO.md` conserva lo imprescindible: quién lo activa, qué lo apaga, qué no es y la remisión. Debe quedar con menos bytes que hoy; lo comprueba el test de tamaño.
3. **`/compact`:** apaga el modo como `/clear`; una aprobación que solo aparece en un resumen no vale. Decisión de Diego implícita en el requerimiento («hay que reactivarlo en un mensaje propio»).
4. **Registro de una aprobación:** `Aprobación: «<cita>», <AAAA-MM-DD>, sesión <session_id>, mensaje <uuid>`. El agente no ve el `uuid` de los mensajes: lo obtiene con el script en modo búsqueda.
5. **Script `skills/revisar-cambio/verificar-aprobacion.mjs`** (Node sin dependencias, sin red; viaja con la skill como `sesiones.py` viaja con `auditar-normas`; se instala con `setup`):
   - `buscar "<cita>" [--proyecto <carpeta>]`: lista los mensajes del dueño que contienen la cita (sesión, `uuid`, fecha, primeras palabras) en las transcripciones del proyecto.
   - `verificar "<cita>" --sesion <id> --uuid <id> [--proyecto <carpeta>] [--modo-sin-pausas] [--externa]`: código 0 si la entrada con ese `uuid` es un mensaje del dueño de una sesión del proyecto que contiene la cita, e imprime el mensaje con lo que rodea a la cita (hasta ~150 caracteres a cada lado) para que el revisor vea si aprobó o rechazó; 1 con el motivo si no existe, es de otra sesión o de otro proyecto, no es del dueño (resultado de herramienta, resumen, notificación, `isMeta`, `isSidechain`, bloque del harness) o no contiene la cita; 1 también si no hay transcripción en esta máquina; 2 solo con `--externa` (el registro declara otra máquina u otro agente) o si un archivo no se pudo leer: «sin verificar», que no autoriza nada hasta que el dueño la confirme en un mensaje propio (revisión S2).
   - **Criterio de «del dueño»:** `type:"user"`, `origin.kind === "human"`, sin `isMeta` ni `isSidechain`, contenido de texto; se descartan los bloques `<system-reminder>` del harness dentro del mensaje (S3). Un mensaje que el dueño escribió mientras el agente trabajaba se guarda como `attachment` `queued_command` mezclado con los avisos de subagentes; no se reconoce y se documenta el límite (el dueño aprueba con el agente quieto o repite el mensaje; decisión de Diego sobre C1, opción A).
   - **Cómo se compara la cita (S1):** sin distinguir mayúsculas ni espacios; una cita de 12 o más caracteres debe aparecer como palabras completas; una más corta («sí», «listo», mínimo 2 caracteres) debe ser el mensaje completo, sin puntuación final. Así «si» no coincide con «sin», «sistema» ni con «no, no actives…». Prueba que el dueño escribió esas palabras, no que aprueben: el revisor lee el mensaje que se imprime y lo copia en `review.md`.
   - **Dónde busca (S4, S1):** solo en las carpetas de configuración que la máquina conoce (`~/.claude`, `CLAUDE_CONFIG_DIR` y las secciones `claude-code` de `~/.ia_dev/manifiesto.json`), y solo en la carpeta del proyecto de la sesión (`--proyecto`, por defecto la carpeta actual; la ruta real, como la nombra Claude Code). El `session_id` debe ser un UUID.
   - **`/compact` (S5):** con `--modo-sin-pausas` se rechaza si después del mensaje hay un resumen de compactación o un `/clear` en esa sesión.
   - Si el formato de la transcripción cambia en una versión de Claude Code, el script falla cerrado (código 1 o 2), nunca aprueba.
6. **La revisión de seguridad lo ejecuta** (paso del encargo de `revisar-cambio`), ella misma y sin `--home`: una aprobación rechazada es un hallazgo que espera al dueño; «sin verificar» se informa y no autoriza nada; sin aprobaciones no se corre. El encargo de cada lente dice si el modo está activo solo para clasificar; la sesión que consolida decide con su propia verificación (S6).
7. **Límite declarado:** el control detecta el error honesto y el «lavado» por resumen, encargo o relevo; no detiene a un agente que pueda escribir archivos (shell o herramienta de escritura) y falsifique una transcripción (es un archivo del mismo usuario), y no entiende si las palabras aprueban (lo lee el revisor). `standards/security.md` lo dice y deja de decir que ninguna revisión contrasta la anotación.
8. **Specs vivas:** se renombra el modo en `agent-privileges`, `change-review`, `proof-of-concept` y `retry-limit` con deltas `MODIFIED` mecánicos (tarea 2.2); un test comprueba que no queda «modo automático» ni «Automatic mode» fuera de los documentos históricos.

## Risks / Trade-offs

- Tras cada `/compact` hay que pedir de nuevo el modo (cerca de los 150 k de contexto): costo moderado solo para quien lo usa.
- El formato de la transcripción no es un contrato documentado: si cambia, el script falla cerrado y la aprobación queda «sin verificar» hasta actualizarlo.
- Una cita genérica («si») es legítima pero débil: exige ser el mensaje completo y el `uuid`, la sesión y el proyecto la acotan; el script no entiende el contexto y el revisor lee el mensaje que muestra.
- Renombrar toca muchos archivos: mecánico y cubierto por el test de nombres.

## Arquitectura

No es una app. El script es independiente del instalador (corre con `node` desde la skill instalada, sin compilar); su lógica son funciones puras exportadas (clasificar una entrada de transcripción, normalizar la cita) más una capa fina de lectura de archivos, testeadas con transcripciones de prueba. `src/architecture.test.ts` no se afecta.

## Estándares

- Agentes de código (`standards/security.md`): se actualiza la nota sobre las aprobaciones y se declara el límite; criterio propio de RQ-056 sobre los hallazgos A1 y M1. Verificación: tests del script y anclas de `src/content.test.ts`.
- `standards/method-unattended.md` sigue el patrón de `standards/method-orchestration.md` (detalle del método fuera de las reglas siempre cargadas).
