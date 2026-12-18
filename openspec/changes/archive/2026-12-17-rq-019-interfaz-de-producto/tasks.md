## 1. Piloto

- [x] 1.1 Recorrido de dos roles y barrido de rutas, anónimo. Evidencia: `docs/piloto-interfaz.md` (agentes Sonnet).

## 2. Regla

- [x] 2.1 Skill `/disenar-interfaz`, en los perfiles y el README, con anclas en `src/content.test.ts`. Evidencia: `src/content.test.ts`, `npm run check` (247 tests).
- [x] 2.2 Entrada «Diseño de la aplicación completa» en `standards/ui.md` (en evaluación). Evidencia: `standards/ui.md`, «Diseño de la aplicación completa».

## 3. Definición de terminado

- [x] 3.1 `npm run check` en verde. Evidencia: 247 tests y build.
- [x] 3.2 `/revisar-cambio` por otro modelo, con la lente de seguridad. Evidencia: `review.md` (Opus 5.5), sin filas pendientes
- [x] 3.3 `ia_dev setup` y `doctor` en un home desechable. Evidencia: con `env -i` y `HOME` temporal, 33 archivos y «Everything is up to date»
- [x] 3.4 `openspec validate --all --strict` y change archivado. Evidencia: `openspec/changes/archive/`
- [x] 3.5 Fila de RQ-019 en `docs/REQUIREMENTS.md`. Evidencia: ✅
- [ ] 3.6 PR con `Closes #3` y CI en verde
