# Tasks

## 1. Test y estándar

- [x] 1.1 `src/approval-records.test.ts`: detección y casos (los de RQ-068 y RQ-075 con su texto anterior a la corrección, mención con registro, `Aprobación:` incompleta, «sin verificar», fila de tabla). Verificar primero que los casos pasados fallan. · Evidencia: los archivos de 46115e6, b467784 y 0e9a240 fallan en las líneas 32, 44 y 46; 5 tests.
- [x] 1.2 En el mismo archivo, recorrer los changes en curso y los archivados posteriores a RQ-075; pasa en el repositorio. · Evidencia: pasa en el repositorio; con una anotación incompleta puesta a propósito en este `design.md` falló nombrando la línea 47.
- [x] 1.3 Seguridad, «Excepciones a un control de seguridad»: la «Verificación» de la entrada nombra el test y sus límites. · Evidencia: «Verificación» de la entrada en `standards/security.md`.

## 2. Definición de terminado

- [x] 2.1 Tests de la lógica central (1.1 y 1.2). · Evidencia: `node --test src/approval-records.test.ts`, 5 en verde.
- [x] 2.2 `npm run check` en verde. · Evidencia: `npm run check`, salida 0, 396 tests en verde.
- [x] 2.3 `/revisar-cambio`: código y seguridad, con sus hallazgos resueltos. · Evidencia: tres rondas de código y seguridad en `review.md`; la tercera sin hallazgos.
- [x] 2.4 `pauta-dev setup` y `doctor` en un HOME desechable, sin `CLAUDE_CONFIG_DIR`. · Evidencia: `setup --agente claude-code` y `doctor` («Everything is up to date») en un HOME desechable. Repetido tras las correcciones.
- [x] 2.5 `openspec validate --strict` y change archivado. · Evidencia: `openspec validate --all --strict` y change archivado.
- [x] 2.6 RQ-078 ✅ en `docs/REQUIREMENTS.md`. · Evidencia: fila RQ-078 en ✅.
- [x] 2.7 PR con `Closes #140` y CI en verde (el merge es del dueño). · Evidencia: PR #141 con el check en verde.
