# Tasks

## 1. Dividir la skill

- [ ] 1.1 Crear `criterios-codigo.md`, `criterios-seguridad.md` y `plantilla-review.md` en `skills/revisar-cambio/` con el texto actual de los pasos 2, 3 y 4, y dejar en `SKILL.md` los punteros, el cierre junto a las reglas y la `description` sin la lista. Verificación: toda línea de la versión de `main` está en alguno de los cuatro archivos, o se anota como cambiada con su motivo.
- [ ] 1.2 Agregar al encargo de las lentes la ruta del anexo y qué hacer si no se puede leer. Verificación: anclas en el test de 1.3.
- [ ] 1.3 Ajustar `src/content.test.ts` (cada ancla en su archivo, tope de 14 KB, anexos existentes) y comprobar la instalación con las rutas reescritas. Verificación: `npm run check` en verde y los tests nuevos fallan si se quita un anexo o se pasa el tope.

## 2. Cierre

- [ ] 2.1 Tests de lo principal y del comportamiento clave (1.3). Verificación: `node --test` en verde.
- [ ] 2.2 `npm run check` en verde.
- [ ] 2.3 `/revisar-cambio` con las lentes de código y de seguridad; `review.md` sin filas pendientes.
- [ ] 2.4 Probar `ia_dev setup` en una carpeta temporal, sin tocar la configuración real. Verificación: los cuatro archivos instalados.
- [ ] 2.5 `openspec validate --strict` y change archivado en el mismo PR.
- [ ] 2.6 RQ-060 en ✅ en `docs/REQUIREMENTS.md`.
- [ ] 2.7 PR con `Closes #98` y CI en verde.
