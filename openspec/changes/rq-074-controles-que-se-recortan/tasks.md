# Tasks

## 1. Regla en las configuraciones

- [x] 1.1 Agregar la regla a `rules.proposal` de `openspec/config.yaml` y `skills/nuevo-proyecto/plantillas/config.yaml`, con su test en `src/content.test.ts`; verificar que el test falla sin la regla y pasa con ella, y que `openspec instructions proposal` la entrega. Evidencia: el test falló sin la regla (71/72 en `src/content.test.ts`) y `npm run check` pasa con ella (390/390); `openspec instructions proposal` la entrega

## 2. Definición de terminado

- [x] 2.1 Tests de la lógica central: el de la tarea 1.1 cubre la regla en las dos configuraciones. Evidencia: test «both OpenSpec configurations ask the proposal…»
- [x] 2.2 `npm run check` en verde. Evidencia: 390/390 y build (2026-12-27)
- [ ] 2.3 `/revisar-cambio` (código y seguridad, por ser reglas para agentes) con `review.md` y sin hallazgos pendientes
- [ ] 2.4 Probar según el tipo (metodología o contenido; leer `method-change-types.md`): proyecto temporal con la plantilla, donde `openspec instructions proposal` entrega la regla entera
- [ ] 2.5 `openspec validate --strict` y archivar el change en el mismo PR
- [ ] 2.6 RQ-074 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 2.7 PR con `Closes #103` y CI en verde; el merge lo hace Diego
