# Tasks

## 1. Perfil propuesto

- [x] 1.1 Regla de dominio del perfil registrado en las carpetas elegidas y su uso en `cli.ts`; tests de los escenarios de «Perfil ya instalado» y «Perfil por defecto» en verde. Evidencia: `recordedProfiles` e `installedProfiles`; tests «Enter and --yes keep…», «a new agent follows…», «folders with different profiles…».

## 2. Quitar el hook

- [x] 2.1 Regla de dominio de permisos que el plan quita, aviso en `plan-text.ts` y confirmación en `cli.ts`; tests de los escenarios de «Quitar los permisos se confirma aparte» en verde. Evidencia: `domain/permissions.ts`; tests «losing the permission hook…», «--yes with a named profile…», «does not remove the hook when a new package drops it», «dropping one file…».
- [x] 2.2 Aviso de `doctor`; tests de «Instalación sin permisos a la vista» en verde. Evidencia: test «doctor says which folder has no permission hook».
- [x] 2.3 `README.md` y el límite en `standards/security.md` («Controles de seguridad parciales»); `npm run check` en verde. Evidencia: `npm run check`: 370 pruebas, 0 fallos.

## 3. Definición de terminado

- [x] 3.1 Tests de la lógica central y del comportamiento clave (los de 1 y 2). Evidencia: 8 tests nuevos en `src/cli.test.ts`.
- [x] 3.2 `npm run check` en verde. Evidencia: 370 pruebas, 0 fallos; lint, typecheck y build.
- [x] 3.3 `/revisar-cambio` (código y seguridad) sin hallazgos sin decisión. Evidencia: `review.md` (7 hallazgos, todos con decisión) e informes en `review-raw/`.
- [x] 3.4 Probado con el `dist` en un `HOME` y `CLAUDE_CONFIG_DIR` de prueba: repetir el paso de `personal` a `base` y ver aviso, confirmación y `doctor`. Evidencia (2026-12-26, commit a3cdad4): `--dry-run` avisa; rechazar la segunda pregunta no escribe y deja el hook; aceptarla lo quita; `doctor` lo dice con salida 0.
- [x] 3.5 `openspec validate --all --strict` y change archivado en el mismo PR. Evidencia: `openspec validate --all --strict` en verde y change archivado con las specs sincronizadas.
- [x] 3.6 RQ-067 ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila RQ-067 en ✅.
- [x] 3.7 PR con `Closes #117` y CI en verde. Evidencia: PR #119 con `Closes #117`, CI en verde.
