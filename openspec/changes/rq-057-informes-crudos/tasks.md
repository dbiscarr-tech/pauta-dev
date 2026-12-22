# Tasks

## 1. Test

- [ ] 1.1 Tests en rojo (`src/review-raw.test.ts`, con `review.md` y informes de prueba): consolidación fiel pasa; severidad o clasificación cambiadas, fila quitada, fila inventada, cabeza de `Rango:` distinta, informe ausente y duplicado con severidad más alta del citado (acepta; sin citar, falla); sección «Independiente: no» exenta
- [ ] 1.2 Funciones puras y la recorrida del repositorio (changes en curso con `review.md` y archivados desde `2026-12-21-rq-057`); los tests de 1.1 en verde

## 2. Reglas

- [ ] 2.1 `skills/revisar-cambio/SKILL.md`: rango por `merge-base` calculado por la skill, el encargo pide `Rango:` y la tabla, y «Consolidar» guarda y commitea el informe crudo antes de `review.md`; anclas en `src/content.test.ts`
- [ ] 2.2 `standards/security.md`: límite declarado (la sesión copia el informe)

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio, con sus informes crudos en `review-raw/`
- [ ] 3.4 `openspec validate --strict` y archivar el change
- [ ] 3.5 RQ-057 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.6 PR con `Closes #88` y CI en verde
