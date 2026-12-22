# Tasks

## 1. Test

- [x] 1.1 Tests en rojo (`src/review-raw.test.ts`, con `review.md` y informes de prueba): consolidación fiel pasa; severidad o clasificación cambiadas, fila quitada, fila inventada, cabeza de `Rango:` distinta, informe ausente y duplicado con severidad más alta del citado (acepta; sin citar, falla); sección «Independiente: no» exenta
  - Evidencia: `src/review-raw.test.ts` (7 casos): consolidación fiel, severidad y clasificación cambiadas, fila quitada o inventada, informe o `Rango:` ausente, cabeza distinta, sección «Independiente: no» exenta, duplicado con la severidad del citado y solo esa. Los escribí junto con el código, sin verlos fallar antes
- [x] 1.2 Funciones puras y la recorrida del repositorio (changes en curso con `review.md` y archivados desde `2026-12-21-rq-057`); los tests de 1.1 en verde
  - Evidencia: funciones puras `rowsOf`, `sectionsOf` y `compare` más la recorrida de changes en curso y archivados desde `2026-12-21-rq-057`; `npm run check` en verde (343 de 343)

## 2. Reglas

- [x] 2.1 `skills/revisar-cambio/SKILL.md`: rango por `merge-base` calculado por la skill, el encargo pide `Rango:` y la tabla, y «Consolidar» guarda y commitea el informe crudo antes de `review.md`; anclas en `src/content.test.ts`
  - Evidencia: `skills/revisar-cambio/SKILL.md`: rango por `merge-base` en el paso 1, `Rango:` y tabla en el encargo, viñeta «Informe crudo» antes de «Consolidar» y la regla «duplica C2»; anclas en `src/content.test.ts`; `npm run check` en verde
- [x] 2.2 `standards/security.md`: límite declarado (la sesión copia el informe)
  - Evidencia: `standards/security.md`, sección «Controles de seguridad parciales»: viñeta con el límite (la sesión copia el informe)

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave
  - Evidencia: los 12 casos de `src/review-raw.test.ts` cubren cada escenario de la spec (consolidación fiel, severidad cambiada, fila quitada, duplicado válido e inválido) más los huecos de la revisión
- [x] 3.2 `npm run check` en verde
  - Evidencia: `npm run check` en verde (346 de 346)
- [x] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio, con sus informes crudos en `review-raw/`
  - Evidencia: `review.md` y `review-raw/` (1-codigo y 2-seguridad): código (Sonnet) y seguridad (Opus) en contexto limpio e independientes; 6 hallazgos de código delegados y corregidos y 8 de seguridad corregidos con la decisión de Diego (2026-12-21, «de acuerdo»); este change no anota aprobaciones, así que no se corrió `verificar-aprobacion.mjs`
- [x] 3.4 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --all --strict` válido; archivado como `2026-12-21-rq-057-informes-crudos`
- [x] 3.5 RQ-057 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: fila RQ-057 en ✅
- [x] 3.6 PR con `Closes #88` y CI en verde
  - Evidencia: PR #95 con `Closes #88`; `check` en verde tras reescribir la rama (la primera versión llevaba una lista de nombres que el escáner de secretos tomó por clave)
