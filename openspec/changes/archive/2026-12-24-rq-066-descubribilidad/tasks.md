## 1. Implementación

- [x] 1.1 Test en `src/content.test.ts` de `keywords`, descripción y primer párrafo (falla antes del cambio) — `the package declares what it is found by`: falló con «missing keyword claude-code» antes del cambio
- [x] 1.2 `keywords` y `description` en `package.json` — el test pasa
- [x] 1.3 Primer párrafo e insignias en `README.md`; las tres insignias responden — `curl`: 200 en las tres («npm: v0.7.0», «license: MIT», «CI - passing»)
- [x] 1.4 Estándar «Publicación de paquetes»: `release.yml` sin cambios en el diff; la versión, el tag y la procedencia se comprueban al publicar — `git diff --stat` no incluye `.github/`

## 2. Definición de terminado

- [x] 2.1 Tests de la lógica central y del comportamiento clave — 1.1
- [x] 2.2 `npm run check` en verde — 360 tests, 0 fallos, build sin errores
- [x] 2.3 `/revisar-cambio` con `review.md` — `review.md`: código, 1 hallazgo Info corregido; `check` en verde
- [x] 2.4 `ia_dev setup` y `doctor` en un home desechable — en un home temporal, sin `CLAUDE_CONFIG_DIR`: `setup` escribió 53 archivos y `doctor` salió con 0 (commit ec8bca5)
- [x] 2.5 `openspec validate --strict` y change archivado en este PR — `openspec validate --all --strict` válido; change archivado
- [x] 2.6 RQ-066 en ✅ en `docs/REQUIREMENTS.md` — fila en ✅
- [x] 2.7 PR con `Closes #111` y CI en verde — PR #112 con el CI en verde
