# Tasks

## 1. Comprobar la herramienta

- [x] 1.1 Con el binario v2.0.3 descargado y su suma comprobada: comando para el historial, censura, código de salida y excepciones, probados en un repositorio desechable con un secreto falso; y escaneo del historial de este repositorio
  - Evidencia: suma OK; en repositorio desechable detecta un secreto borrado, uno de un merge y uno en un mensaje, sin mostrar el valor, con salida 1; con `--ignore-file` la excepción se respeta; historial de este repositorio sin hallazgos. Comando en `design.md`

## 2. CI y catálogo

- [x] 2.1 Test de anclas en `src/content.test.ts` (versión, SHA-256, `fetch-depth: 0` y censura, iguales en los dos workflows), visto en rojo
  - Evidencia: Test «the CI template and this repository's CI scan the git history for secrets» en `src/content.test.ts`, visto en rojo («has the secret scan step») antes del paso
- [x] 2.2 Paso de escaneo en `skills/nuevo-proyecto/plantillas/ci.yml` y `.github/workflows/ci.yml`
  - Evidencia: paso «Secrets in the git history» idéntico en ambos workflows, con `fetch-depth: 0`; el test de anclas en verde
- [x] 2.3 Entrada «Secretos en el repositorio» en `standards/security.md` con sus límites, y mención en `global/METODO.md`
  - Evidencia: entrada «Secretos en el repositorio» (con «Límites») en `standards/security.md`; mención en `global/METODO.md` y `docs/metodologia.md`; el test de anclas las comprueba
- [x] 2.4 Verificación del estándar: el comando del workflow sale en rojo con un secreto de prueba en un repositorio desechable
  - Evidencia: el script del workflow (binario de macOS) en repositorio desechable: limpio sale 0; secreto falso en historial, merge y mensaje sale 1 sin mostrar el valor; suma incorrecta no ejecuta y sale 1; con `.betterleaksignore` solo se ignoran las huellas listadas

## 3. Cierre

- [x] 3.1 Tests: cada escenario de la spec contrastado con su comprobación
  - Evidencia: cada escenario de la spec tiene su comprobación: historial con secreto, sin hallazgos, falla otra verificación, log sin valor, suma distinta y excepción con la prueba de 2.4; las dos escenas de revisión (huella y paso) con anclas en el test; el paso completo comparado y visto fallar con 7 variantes
- [x] 3.2 `npm run check` en verde
  - Evidencia: `lint`, `typecheck`, `test` (284 de 284), `build` y `openspec validate --all --strict` (24 de 24) en verde
- [x] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
  - Evidencia: `review.md`: código (Sonnet) y dos pasadas de seguridad (Opus) en contexto limpio; 10 hallazgos, todos con decisión; las correcciones de S5 a S8 pasaron `check` y las pruebas de variantes, sin tercera pasada
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
  - Evidencia: home desechable con `env -i`: `setup` escribe 42 archivos dentro de él, `doctor` dice «Everything is up to date», y la entrada y las reglas nuevas quedan instaladas
- [x] 3.5 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --all --strict`: 24 de 24; change archivado con su `## Purpose` real
- [x] 3.6 RQ-043 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: `docs/REQUIREMENTS.md`
- [x] 3.7 PR con `Closes #61` y `Closes #51`, y CI en verde
  - Evidencia: PR #62; CI en verde, y el paso «Secrets in the git history» corrió en Linux: suma OK y «no leaks found»
