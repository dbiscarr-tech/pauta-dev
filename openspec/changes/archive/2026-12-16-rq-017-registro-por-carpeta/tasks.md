## 1. Instalaciones por carpeta

- [x] 1.1 Clave por agente y carpeta, campos `directorio` y `comun`, y normalización del manifiesto anterior en `src/domain/`; verificar con tests unitarios (carpeta por defecto, otra carpeta, sección antigua en otra carpeta, sin archivo de reglas). Evidencia: `src/domain/installations.test.ts` (9 tests); `npm run check` en verde. Implementó: subagente `claude-haiku-5-5`; la sesión corrigió un mensaje de error en español.
- [x] 1.2 `prepareSetup` y `planSetup` con carpetas resueltas, hashes compartidos, aviso y conflictos acotados a la corrida; verificar con un test de dos carpetas en `src/cli.test.ts` (nada se quita de la primera) y otro con dos `CODEX_HOME`. Evidencia: tests de dos carpetas, manifiesto anterior y dos `CODEX_HOME` en `src/cli.test.ts`, reglas en `plan.test.ts` y conflicto en `filesystem.test.ts`; `npm run check` (207 tests). Implementó: subagente `claude-haiku-5-5`, con una segunda vuelta por un archivo que el encargo omitió.
- [x] 1.3 `doctor` sobre todas las carpetas registradas, con la carpeta en el informe y el aviso de carpeta inexistente; verificar con los escenarios de la spec y comprobando que no escribe. Evidencia: tests de dos carpetas, carpeta borrada y manifiesto anterior en `src/cli.test.ts` y de dominio en `doctor.test.ts`; `npm run check` (212 tests). Implementó: subagente `claude-haiku-5-5`.

## 2. Respaldo completo

- [x] 2.1 Carpeta de respaldos por instalación en `filesystem.ts` (0700, ruta relativa, `raiz/`, sufijo `-2`, copia antes de escribir o borrar); verificar con tests: reemplazo sin ediciones, quitado, copia que falla (no se toca el original) y sin nada que respaldar. Evidencia: tests de respaldo en `src/infrastructure/filesystem.test.ts` y `plan.test.ts`; `npm run check` (219 tests). Implementó: subagente `claude-haiku-5-5`.
- [x] 2.2 Textos del plan y del resultado; verificar con los tests de salida (cuenta de copias y carpeta). Evidencia: `src/plan-text.test.ts` y `src/cli.test.ts`; `npm run check` (225 tests). Implementó: subagente `claude-haiku-5-5`.
- [x] 2.3 `README.md`: respaldos, varias carpetas, restauración a mano, secretos y vuelta a una versión anterior; la versión queda en 0.3.0, que aún no se publica (sin tag ni release); verificar con `npm run check` (incluye `package.test.ts`). Evidencia: diff de `README.md` contrastado con `src/`; `npm run check` en verde. Implementó: subagente `claude-haiku-5-5`.

## 3. Estándares

- [x] 3.1 Seguridad: comprobar en un test que la carpeta de respaldos queda `0700` y la copia conserva los permisos del original. Evidencia: test «the backup folders are 0700 whatever the umask or an earlier mode» en `filesystem.test.ts`. Verificó la sesión.
- [x] 3.2 Entrega: nota del cambio según `standards/delivery.md`; verificar contra la «Verificación» de «Versiones y commits» y «Cambios publicados». Evidencia: commits `feat(RQ-017)` y `docs(RQ-017)` (Conventional Commits); las notas del release salen del PR, que dirá el cambio de ubicación de los respaldos. Verificó la sesión.

## 4. Definición de terminado

- [x] 4.1 Tests de la lógica central y del comportamiento clave (los de los grupos 1 y 2). Evidencia: tests de los grupos 1 y 2.
- [x] 4.2 `npm run check` en verde. Evidencia: `npm run check` con salida 0 (225 tests).
- [x] 4.3 `/revisar-cambio` (código y seguridad: el instalador escribe reglas, skills y permisos) y decisiones de Diego en `review.md`. Evidencia: `review.md` (C1, C2 y S1 resueltos; revisor `claude-opus-5-5`).
- [x] 4.4 `ia_dev setup` y `doctor` con `HOME` y las variables de carpeta en una carpeta temporal: dos carpetas, actualización y respaldos. Evidencia: con `env -i` y `HOME` temporal, la versión de `main` instaló en la carpeta por defecto y la nueva en `.claude-work` sin tocar la primera; `doctor` leyó el manifiesto anterior (todo al día); una actualización copió los 2 archivos reemplazado y quitado a `respaldos/<fecha>` (0700); la carpeta borrada se informó; `~/.claude` real sin cambios.
- [x] 4.5 `openspec validate --strict` y archivar en el mismo PR. Evidencia: `openspec validate --all --strict` sin errores tras archivar.
- [x] 4.6 RQ-017 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila actualizada en este commit.
- [x] 4.7 PR con `Closes #102` y CI en verde; el merge es de Diego. Evidencia: PR #105 con `Closes #102`, job `check` aprobado.
