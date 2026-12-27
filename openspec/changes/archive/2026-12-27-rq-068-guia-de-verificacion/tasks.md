# Tasks

## 1. Reglas

- [x] 1.1 Escribir `standards/method-app-check.md`: cuándo se lee, contenido de la guía, primera escritura, ejecución completa, mantención y límites (incluida la decisión sobre la revisión de seguridad). Evidencia: archivo creado; anclas en el test de RQ-068
- [x] 1.2 Nombrar el anexo en el punto 4 de `global/METODO.md`, dentro de los 16 KiB. Evidencia: 16.312 bytes; test de 16 KiB en verde
- [x] 1.3 Anotar la guía en `skills/nuevo-proyecto/plantillas/AGENTS.md`. Evidencia: línea bajo «Desde el primer commit con código»; test de RQ-068
- [x] 1.4 Anclas en `src/content.test.ts` para el puntero, el contenido y los límites del anexo, y la línea de la plantilla. Evidencia: `npm run check`, 387 tests en verde

## 2. Prueba en una app real

- [x] 2.1 En una copia desechable de `security-strategy-tracker-ia`, escribir su guía siguiendo el anexo y ejecutarla entera; el repositorio original no se toca. Evidencia: guía escrita y ejecutada entera en una copia: datos demo, `/api/health` 200, el proceso que escucha es hijo del iniciado, ingreso a `/home`, `/risks` con 9 filas y el puerto libre al final. Hallazgos llevados al anexo: escuchar solo en la máquina local y limpiar sin borrado recursivo forzado, que el hook bloquea

## 3. Cierre

- [x] 3.1 Tests de las reglas (tarea 1.4). Evidencia: test «point 4 sends to the app-check annex»
- [x] 3.2 `npm run check` en verde. Evidencia: 387 tests y build sin errores
- [x] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio. Evidencia: `review.md`, seis secciones sin filas pendientes
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable sin `CLAUDE_CONFIG_DIR`, con el anexo instalado. Evidencia: home desechable con Claude Code: 55 archivos, `doctor` al día desde `c2d1789`, anexo instalado y nombrado en las reglas
- [x] 3.5 `openspec validate --strict` y archivar el change. Evidencia: válido y archivado como `2026-12-27-rq-068-guia-de-verificacion`
- [x] 3.6 RQ-068 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila en ✅
- [x] 3.7 PR con `Closes #120` y CI en verde. Evidencia: PR #129, `check` en verde
