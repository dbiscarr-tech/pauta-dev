## 1. Comparación antes del texto

- [x] 1.1 Fijar 3 casos inventados (defecto previo; segunda ronda con la misma clase; hecho comprobable ejecutando) y su umbral, y correrlos con la skill actual · `evaluacion.md`: 3/9 con la skill anterior (tienda corregida y repetida)
- [x] 1.2 Contrastar las reglas propuestas con las rondas 2 en adelante de RQ-063, RQ-064, RQ-068 y RQ-071: qué hallazgos reales se habrían perdido y en qué ronda se habría parado. Si se pierde alguno Alto o Medio, volver al dueño · sección «Comparación con lo archivado» de `design.md`; el dueño eligió parar desde Medio

## 2. Implementación

- [x] 2.1 Test de anclas en `src/content.test.ts` para rondas, parada, previos y hecho probado · test «bounds review rounds» en `src/content.test.ts`
- [x] 2.2 `skills/revisar-cambio/plantilla-review.md` y puntero en `SKILL.md` · `plantilla-review.md` y puntero en `SKILL.md` (14.299 bytes)
- [x] 2.3 Repetir los casos de 1.1 con el texto nuevo y anotar modelo, fecha y aciertos · `evaluacion.md`: 9/9, Sonnet 5.6 y Opus 5.6, 2026-12-27
- [x] 2.4 Comprobar que `src/review-raw.test.ts` acepta «repite S3» y la lista de previos · la expresión de `review-raw.test.ts` acepta la fila «repite S1» y no toma las de «Previos»; `npm run check`

## 3. Cierre (Definición de terminado)

- [x] 3.1 Tests de las anclas · ancla en `src/content.test.ts`
- [x] 3.2 `npm run check` en verde · 391 tests, 0 fallos
- [x] 3.3 `/revisar-cambio` con las lentes de código y seguridad · `review.md`: 6 secciones (tres rondas), todas las filas con decisión; informes en `review-raw/`
- [x] 3.4 `setup` y `doctor` en un home desechable, con `CLAUDE_CONFIG_DIR` apuntando ahí · en un home desechable con `env -i` (sin `CLAUDE_CONFIG_DIR`): `doctor` «Everything is up to date», skill idéntica (3311a94)
- [x] 3.5 `openspec validate --strict` y change archivado · `openspec validate --strict` y `openspec archive`
- [x] 3.6 RQ-075 en ✅ en `docs/REQUIREMENTS.md` · fila RQ-075 en ✅
- [x] 3.7 PR con `Closes #135` y CI en verde · PR #139 con `Closes #135`; el CI se comprueba en el PR
