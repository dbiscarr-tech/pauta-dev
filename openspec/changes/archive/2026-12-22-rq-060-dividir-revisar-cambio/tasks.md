# Tasks

## 1. Dividir la skill

- [x] 1.1 Crear `criterios-codigo.md`, `criterios-seguridad.md` y `plantilla-review.md` en `skills/revisar-cambio/` con el texto actual de los pasos 2, 3 y 4, y dejar en `SKILL.md` los punteros, el cierre junto a las reglas y la `description` sin la lista. Verificación: toda línea de la versión de `main` está en alguno de los cuatro archivos, o se anota como cambiada con su motivo.
  - Evidencia: `SKILL.md` 14 265 bytes y tres anexos. Contra `main` solo cambian 5 líneas: `description`, fila de pantallas, encargo, la lista repetida del paso 3 y la frase del paso 4.
- [x] 1.2 Agregar al encargo de las lentes la ruta del anexo y qué hacer si no se puede leer. Verificación: anclas en el test de 1.3.
  - Evidencia: sección «Anexos» y encargo; anclas en `src/content.test.ts`.
- [x] 1.3 Ajustar `src/content.test.ts` (cada ancla en su archivo, tope de 14 KB, anexos existentes) y comprobar la instalación con las rutas reescritas. Verificación: `npm run check` en verde y los tests nuevos fallan si se quita un anexo o se pasa el tope.
  - Evidencia: `npm run check`: 350 tests en verde; el test nuevo falla sin un anexo y con el archivo sobre 14 KB.

## 2. Cierre

- [x] 2.1 Tests de lo principal y del comportamiento clave (1.3). Verificación: `node --test` en verde.
  - Evidencia: mismo test de 1.3.
- [x] 2.2 `npm run check` en verde.
  - Evidencia: `npm run check` en verde.
- [x] 2.3 `/revisar-cambio` con las lentes de código y de seguridad; `review.md` sin filas pendientes.
  - Evidencia: `review.md`, secciones 1 a 5; sin filas pendientes; la última pasada de seguridad sin hallazgos.
- [x] 2.4 Probar `ia_dev setup` en una carpeta temporal, sin tocar la configuración real. Verificación: los cuatro archivos instalados.
  - Evidencia: `setup` en homes desechables (`env -i`): cinco archivos en `.claude` y `.agents`, con `CLAUDE_CONFIG_DIR` las rutas de los anexos quedan reescritas y `doctor` al día.
- [x] 2.5 `openspec validate --strict` y change archivado en el mismo PR.
  - Evidencia: `openspec validate --all --strict`: 26 de 26; archivado.
- [x] 2.6 RQ-060 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: fila de `docs/REQUIREMENTS.md`.
- [x] 2.7 PR con `Closes #98` y CI en verde.
  - Evidencia: PR #101 con `Closes #98`, CI en verde.
