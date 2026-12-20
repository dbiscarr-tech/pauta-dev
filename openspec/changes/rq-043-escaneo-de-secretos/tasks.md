# Tasks

## 1. Comprobar la herramienta

- [x] 1.1 Con el binario v2.0.3 descargado y su suma comprobada: comando para el historial, censura, código de salida y excepciones, probados en un repositorio desechable con un secreto falso; y escaneo del historial de este repositorio
  - Evidencia: suma OK; en repositorio desechable detecta un secreto borrado, uno de un merge y uno en un mensaje, sin mostrar el valor, con salida 1; con `--ignore-file` la excepción se respeta; historial de este repositorio sin hallazgos. Comando en `design.md`

## 2. CI y catálogo

- [ ] 2.1 Test de anclas en `src/content.test.ts` (versión, SHA-256, `fetch-depth: 0` y censura, iguales en los dos workflows), visto en rojo
- [ ] 2.2 Paso de escaneo en `skills/nuevo-proyecto/plantillas/ci.yml` y `.github/workflows/ci.yml`
- [ ] 2.3 Entrada «Secretos en el repositorio» en `standards/security.md` con sus límites, y mención en `global/METODO.md`
- [ ] 2.4 Verificación del estándar: el comando del workflow sale en rojo con un secreto de prueba en un repositorio desechable

## 3. Cierre

- [ ] 3.1 Tests: cada escenario de la spec contrastado con su comprobación
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-043 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #61` y `Closes #51`, y CI en verde
