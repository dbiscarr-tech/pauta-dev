## 1. Comprobación previa

- [ ] 1.1 En un repositorio de prueba, comprobar si el modo `auto` de Claude Code permite `gh pr merge` hacia `integracion` con el hook sin opinar o con «allow»; si no, volver a Diego (parcial: las reglas por defecto lo permiten si el dueño lo nombra, ver design; falta la prueba real, que va con la 4.3)

## 2. Hook

- [x] 2.1 Tests en `src/claude-permissions.test.ts` de los escenarios de `agent-permissions`, con un `gh` simulado · tres tests nuevos en `src/claude-permissions.test.ts`
- [x] 2.2 `guard.mjs`: modo, ask → deny y bloqueo de la variable · `node --test src/claude-permissions.test.ts`, 18 de 18
- [x] 2.3 `guard.mjs`: merge comprobado, rama `integracion` y PR final · mismos tests

## 3. Reglas

- [ ] 3.1 `standards/method-autonomous.md` (activación, qué se pregunta, segunda opinión, aparcado, cola, resumen) y su instalación
- [ ] 3.2 `global/METODO.md` y `global/CLAUDE.md`: nombrar el modo y la excepción del merge, dentro del presupuesto
- [ ] 3.3 `standards/method-session.md`: datos configurables
- [ ] 3.4 `standards/security.md` con la desviación y sus límites; `README.md`
- [x] 3.5 CI: `integracion` en `pull_request` (plantilla y este repositorio) · `pull_request` de los dos archivos incluye `integracion`; `npm run check`
- [ ] 3.6 Anclas en `src/content.test.ts`

## 4. Cierre

- [ ] 4.1 `npm run check` en verde
- [ ] 4.2 `/revisar-cambio` con código y seguridad; hallazgos resueltos
- [ ] 4.3 Probar el modo de punta a punta en un repositorio de prueba con dos requerimientos, uno con una espera · verifies: owner
- [ ] 4.4 `openspec validate --strict` y archivar
- [ ] 4.5 RQ-071 ✅ en `docs/REQUIREMENTS.md`
- [ ] 4.6 PR con `Closes #124` y CI en verde
