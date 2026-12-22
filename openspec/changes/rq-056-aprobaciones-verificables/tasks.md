# Tasks

## 1. Script de verificación

- [x] 1.1 Tests en rojo (`src/approval.test.ts`, con transcripciones de prueba): `verificar` da 0 con un mensaje del dueño (`origin.kind:"human"`) que contiene la cita; da 1 con el resumen de `/compact` (sin `origin`), un `tool_result`, una notificación de subagente, `isMeta`, `isSidechain`, otra sesión, un `uuid` inexistente o una cita que no está; da 2 sin transcripción; rechaza un `session_id` con caracteres que no son `[0-9a-f-]` y una cita de menos de 2 caracteres; `buscar` lista solo mensajes del dueño y recorre varias carpetas de configuración; un formato desconocido falla cerrado
  - Evidencia: `src/approval.test.ts` (10 casos) fallaba antes del script (7 de 10 en rojo): dueño verificado, bloques de texto, resultado de herramienta, resumen de `/compact`, notificación, `isMeta`, `isSidechain`, `origin` nulo, otra sesión, `uuid` inexistente, sin transcripción (código 2), `session_id` inválido, cita corta, formato desconocido, `buscar` por varias carpetas de configuración y que el script no usa red ni escribe
- [x] 1.2 `skills/revisar-cambio/verificar-aprobacion.mjs` con funciones puras exportadas y la capa de archivos; los tests de 1.1 en verde y la skill instalada lo lleva (`content.test.ts`: lista de archivos de la skill)
  - Evidencia: `skills/revisar-cambio/verificar-aprobacion.mjs` (funciones puras exportadas y capa de archivos; sin red, sin escritura, sin comandos); `node --test src/approval.test.ts` 10 de 10 y `npm run check` en verde (323 de 323); cita mínima de 2 caracteres (un «sí» es una aprobación legítima, el `uuid` y la sesión la acotan). Falta comprobar que `setup` instala el archivo (3.4)

## 2. Reglas

- [x] 2.1 `standards/method-unattended.md` (el modo sin pausas: quién lo activa, qué lo apaga incluido `/compact`, qué no es —el modo `auto` de Claude Code—, qué cambia, qué se pregunta, cómo se anota una aprobación y cómo se verifica); `global/METODO.md` y `global/CLAUDE.md` con el nombre nuevo, lo imprescindible y la remisión, y la entrada en «Before X, read Y»; las reglas cargadas quedan con menos bytes que hoy (`content.test.ts`)
  - Evidencia: `standards/method-unattended.md` nuevo (modo, qué lo activa y apaga, `/compact`, el modo `auto` de Claude Code, registro y verificación de aprobaciones, límite); `METODO.md` con «Unattended mode» en una línea y la remisión en «Before X, read Y»; `CLAUDE.md` renombrado; las tres reglas cargadas pasan de 32 755 a 32 497 bytes (límite 32 768; antes quedaban 13 de margen, ahora 271); anclas movidas al anexo en `content.test.ts`
- [x] 2.2 Renombrar el modo en `skills/revisar-cambio/SKILL.md` (con el paso que ejecuta el script), `GUIA.md`, `standards/security.md` (la nota de aprobaciones y el límite), `src/content.test.ts` y las specs vivas (deltas `MODIFIED` en `agent-privileges`, `change-review`, `proof-of-concept` y `retry-limit`); test de que no queda «modo automático» ni «Automatic mode» fuera de `docs/` y `openspec/changes/archive/`; anclas del modo y de `/compact`
  - Evidencia: `skills/revisar-cambio/SKILL.md` (nombre nuevo y paso que ejecuta el script con su resultado 0/1/2), `GUIA.md`, `standards/security.md` (la nota ya no dice que ninguna revisión la contrasta; declara el límite) y deltas de spec en `agent-privileges`, `change-review`, `proof-of-concept` (REMOVED y ADDED con escenario renombrado, porque un escenario no se renombra en MODIFIED) y `retry-limit`; test «the unattended mode has one name…» (sin «modo automático» en reglas, skills y specs vivas, salvo las que un change sin archivar renombra al archivarse); `openspec validate --strict` válido; `npm run check` en verde (324 de 324)

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad, porque cambia autorización de agentes) en contexto limpio; la revisión de seguridad ejecuta el script sobre las aprobaciones de este change
- [ ] 3.4 `ia_dev setup` en un home desechable con `env -i`, y el script instalado se corre en modo `buscar` y `verificar` sobre una transcripción de prueba
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-056 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #87` y CI en verde
