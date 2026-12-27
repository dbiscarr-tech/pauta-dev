# Tasks

## 1. Reglas

- [ ] 1.1 Escribir `standards/method-app-check.md`: cuándo se lee, contenido de la guía, primera escritura, ejecución completa, mantención y límites (incluida la decisión sobre la revisión de seguridad)
- [ ] 1.2 Nombrar el anexo en el punto 4 de `global/METODO.md`, dentro de los 16 KiB
- [ ] 1.3 Anotar la guía en `skills/nuevo-proyecto/plantillas/AGENTS.md`
- [ ] 1.4 Anclas en `src/content.test.ts` para el puntero, el contenido y los límites del anexo, y la línea de la plantilla

## 2. Prueba en una app real

- [ ] 2.1 En una copia desechable de `security-strategy-tracker-ia`, escribir su guía siguiendo el anexo y ejecutarla entera; el repositorio original no se toca

## 3. Cierre

- [ ] 3.1 Tests de las reglas (tarea 1.4)
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable sin `CLAUDE_CONFIG_DIR`, con el anexo instalado
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-068 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #120` y CI en verde
