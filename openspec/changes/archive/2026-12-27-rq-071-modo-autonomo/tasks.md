## 1. Comprobación previa

- [ ] 1.1 En un repositorio de prueba, comprobar si el modo `auto` de Claude Code permite `gh pr merge` hacia `integracion` con el hook sin opinar o con «allow»; si no, volver a Diego (parcial: las reglas por defecto lo permiten si el dueño lo nombra, ver design; falta la prueba real, que va con la 4.3)

## 2. Hook

- [x] 2.1 Tests en `src/claude-permissions.test.ts` de los escenarios de `agent-permissions`, con un `gh` simulado · tres tests nuevos en `src/claude-permissions.test.ts`
- [x] 2.2 `guard.mjs`: modo, ask → deny y bloqueo de la variable · `node --test src/claude-permissions.test.ts`, 18 de 18
- [x] 2.3 `guard.mjs`: merge comprobado, rama `integracion` y PR final · mismos tests

## 3. Reglas

- [x] 3.1 `standards/method-autonomous.md` (activación, qué se pregunta, segunda opinión, aparcado, cola, resumen) y su instalación · `standards/method-autonomous.md`; se instala con la carpeta `standards/`
- [x] 3.2 `global/METODO.md` y `global/CLAUDE.md`: nombrar el modo y la excepción del merge, dentro del presupuesto · `METODO.md` en 16294 de 16384 bytes
- [x] 3.3 `standards/method-session.md`: datos configurables · viñetas en `method-session.md`, también las otras tres reglas generales
- [x] 3.4 `standards/security.md` con la desviación y sus límites; `README.md` · viñeta RQ-071 en `security.md` y «Autonomous mode» en `README.md`
- [x] 3.5 CI: `integracion` en `pull_request` (plantilla y este repositorio) · `pull_request` de los dos archivos incluye `integracion`; `npm run check`
- [x] 3.6 Anclas en `src/content.test.ts` · test «autonomous mode is named by the method»

## 4. Cierre

- [x] 4.1 `npm run check` en verde · 381 tests
- [x] 4.2 `/revisar-cambio` con código y seguridad; hallazgos resueltos · `review.md`: seis rondas, sin filas pendientes
- [x] 4.3 Probar el modo de punta a punta en un repositorio de prueba con dos requerimientos, uno con una espera · verifies: owner · repositorio `dbiscarr-tech/pauta-prueba-autonomo` creado y protegido; el hook, contra su PR #1 real, deja pasar el commit correcto y niega otro (2026-12-27). Sesión de Diego (c759871a, 2026-12-27): un mensaje, ninguna pregunta; RQ-001 mergeado en `integracion` (PR #4), RQ-002 aparcado (#2), PR final #5 a `main`. El hook negó 3 comandos inocuos (ver design)
- [x] 4.4 `openspec validate --strict` y archivar · `openspec validate --all --strict`; archivado
- [x] 4.5 RQ-071 ✅ en `docs/REQUIREMENTS.md` · fila RQ-071 en ✅
- [ ] 4.6 PR con `Closes #124` y CI en verde
