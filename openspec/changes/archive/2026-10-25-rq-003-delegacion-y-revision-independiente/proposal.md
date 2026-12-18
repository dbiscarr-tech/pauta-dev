# Proposal

## Why

RQ-003 (#57). Se midieron 82 `review.md` de los 6 proyectos de Diego (223 hallazgos): el 58 % terminó «Corregido», el resto fue casi todo informativo o fuera de alcance, no hubo ningún hallazgo crítico ni alto, y Diego nunca descartó uno de severidad media. En la práctica su decisión rara vez cambia el resultado, pero cada change se detiene a esperarla. Además, la regla «idealmente la revisa un agente distinto del que implementó» casi no se cumple: 71 de las 82 revisiones las hizo el mismo agente o la misma sesión que implementó.

## What Changes

- **Delegación:** quien implementó corrige (según lo que el revisor marcó delegable), dentro del mismo change y sin esperar a Diego, los hallazgos de la revisión de código de severidad **Media, Baja o Info**, y anota la decisión como «Corregido (delegado)». Diego ve igual el resumen en la conversación y en el PR.
- **Se detiene y espera a Diego** cuando el hallazgo es **Alta o Crítica**, cuando viene de la **revisión de seguridad** (de cualquier severidad), o cuando corregirlo exige elegir un comportamiento o una regla de negocio que ni el requerimiento ni el `design.md` definen.
- **Revisor independiente:** `/revisar-cambio` se corre con un modelo o agente distinto del que implementó, y en contexto limpio. Orden de preferencia: otro agente de código ya instalado (Codex, opencode), luego un subagente con otro modelo, y por último la misma sesión. `review.md` registra la independencia; si no hubo un revisor distinto, queda marcado «no independiente» y Diego lo ve en la conversación.
- **Clasificación por el revisor:** el revisor marca cada hallazgo como «delegable» o «espera a Diego». Quien implementó solo ejecuta lo marcado delegable; no se autoriza a sí mismo.
- **Modo orquestador (opcional):** la sesión coordina y habla con Diego; cada tarea de `tasks.md` la implementa un subagente con contexto limpio, la sesión verifica (`npm run check` y lectura del diff), marca la tarea y commitea, y la revisión la hace un revisor distinto. Se recomienda en changes de código con varias tareas; en cambios chicos o de Markdown no compensa.
- **Sin cambios:** el merge, las decisiones de producto, la prueba en la app y el resto de la «Definición de terminado» siguen igual.
- Se actualizan `global/CLAUDE.md` (Definición de terminado, punto 3, y una regla breve del modo orquestador), `skills/revisar-cambio/SKILL.md`, `skills/auditar-normas/SKILL.md` (reporta las revisiones «no independientes») y `docs/metodologia.md`.

Fuera de alcance: un orquestador externo o fábrica automatizada (el modo orquestador es un patrón de la sesión con subagentes, sin software nuevo). Se reevalúa cuando estos dos cambios lleven un tiempo en uso.

## Capabilities

### New Capabilities
- `change-review`: cómo se revisa el diff de un change: quién revisa, qué hallazgos corrige el agente sin esperar y cuáles esperan a Diego, y cómo queda registrado en `review.md`.

### Modified Capabilities

## Impact

- **Archivos:** `global/CLAUDE.md`, `skills/revisar-cambio/SKILL.md`, `skills/auditar-normas/SKILL.md`, `docs/metodologia.md`, `GUIA.md` (si repite la regla) y `src/content.test.ts`.
- **Instalación:** `global/CLAUDE.md` y las skills se copian a cada agente con `ia_dev setup`; los proyectos reciben el cambio al reinstalar. No cambia el instalador (`src/domain`, `src/infrastructure`).
- **Necesidades que toca (de `~/.claude/standards/README.md`):** entrega (flujo y Definición de terminado) y seguridad (qué hallazgos nunca se delegan). No toca API, datos, identidad, observabilidad, integraciones ni interfaz.
- **Riesgo asumido:** un hallazgo de severidad media se corrige sin que Diego lo vea antes. Se acota con las excepciones de arriba y con el resumen obligatorio; Diego puede revertir en el PR.
