# Tasks

## 1. Script de verificación

- [ ] 1.1 Tests en rojo (`src/approval.test.ts`, con transcripciones de prueba): `verificar` da 0 con un mensaje del dueño (`origin.kind:"human"`) que contiene la cita; da 1 con el resumen de `/compact` (sin `origin`), un `tool_result`, una notificación de subagente, `isMeta`, `isSidechain`, otra sesión, un `uuid` inexistente o una cita que no está; da 2 sin transcripción; rechaza un `session_id` con caracteres que no son `[0-9a-f-]` y una cita de menos de 3 caracteres; `buscar` lista solo mensajes del dueño y recorre varias carpetas de configuración; un formato desconocido falla cerrado
- [ ] 1.2 `skills/revisar-cambio/verificar-aprobacion.mjs` con funciones puras exportadas y la capa de archivos; los tests de 1.1 en verde y la skill instalada lo lleva (`content.test.ts`: lista de archivos de la skill)

## 2. Reglas

- [ ] 2.1 `standards/method-unattended.md` (el modo sin pausas: quién lo activa, qué lo apaga incluido `/compact`, qué no es —el modo `auto` de Claude Code—, qué cambia, qué se pregunta, cómo se anota una aprobación y cómo se verifica); `global/METODO.md` y `global/CLAUDE.md` con el nombre nuevo, lo imprescindible y la remisión, y la entrada en «Before X, read Y»; las reglas cargadas quedan con menos bytes que hoy (`content.test.ts`)
- [ ] 2.2 Renombrar el modo en `skills/revisar-cambio/SKILL.md` (con el paso que ejecuta el script), `GUIA.md`, `standards/security.md` (la nota de aprobaciones y el límite), `src/content.test.ts` y las specs vivas (deltas `MODIFIED` en `agent-privileges`, `change-review`, `proof-of-concept` y `retry-limit`); test de que no queda «modo automático» ni «Automatic mode» fuera de `docs/` y `openspec/changes/archive/`; anclas del modo y de `/compact`

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad, porque cambia autorización de agentes) en contexto limpio; la revisión de seguridad ejecuta el script sobre las aprobaciones de este change
- [ ] 3.4 `ia_dev setup` en un home desechable con `env -i`, y el script instalado se corre en modo `buscar` y `verificar` sobre una transcripción de prueba
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-056 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #87` y CI en verde
