# Tasks

## 1. Test y estándar

- [ ] 1.1 `src/approval-records.test.ts`: detección y casos (los de RQ-068 y RQ-075 con su texto anterior a la corrección, mención con registro, `Aprobación:` incompleta, «sin verificar», fila de tabla). Verificar primero que los casos pasados fallan.
- [ ] 1.2 En el mismo archivo, recorrer los changes en curso y los archivados posteriores a RQ-075; pasa en el repositorio.
- [ ] 1.3 Seguridad, «Excepciones a un control de seguridad»: la «Verificación» de la entrada nombra el test y sus límites.

## 2. Definición de terminado

- [ ] 2.1 Tests de la lógica central (1.1 y 1.2).
- [ ] 2.2 `npm run check` en verde.
- [ ] 2.3 `/revisar-cambio`: código y seguridad, con sus hallazgos resueltos.
- [ ] 2.4 `pauta-dev setup` y `doctor` en un HOME desechable, sin `CLAUDE_CONFIG_DIR`.
- [ ] 2.5 `openspec validate --strict` y change archivado.
- [ ] 2.6 RQ-078 ✅ en `docs/REQUIREMENTS.md`.
- [ ] 2.7 PR con `Closes #140` y CI en verde (el merge es del dueño).
