# Tasks

## 1. Implementación

- [x] 1.1 `global/METODO.md`: prueba de concepto (activación, plazo, qué se exime y qué no, registro, consolidación), con su test de ancla en `src/content.test.ts` — evidencia: test «proof of concept» de `src/content.test.ts`
- [x] 1.2 `standards/README.md` («Prototipos») y `standards/security.md` (dónde se anota la excepción sin change ni PR) — evidencia: diff de `standards/README.md` y `standards/security.md`

## 2. Estándares

- [x] 2.1 Seguridad («Excepciones a un control de seguridad»): la regla dice quién la aprueba y dónde queda la aprobación — evidencia: «only if the owner asks…», registro y `standards/security.md`; anclas en el test

## 3. Definición de terminado

- [x] 3.1 Tests de la lógica central (los de 1.1) — evidencia: test de 1.1
- [x] 3.2 `npm run check` en verde — evidencia: `npm run check`, 281/281
- [x] 3.3 `/revisar-cambio`: código y seguridad, hallazgos decididos — evidencia: `review.md`: código (Sonnet) y seguridad (Opus), 11 hallazgos con decisión
- [x] 3.4 `ia_dev setup` y `doctor` en un home temporal (sin tocar la configuración real) — evidencia: `env -i HOME=<tmp> … setup --agente claude-code` y `doctor`; la regla queda instalada
- [x] 3.5 `openspec validate --all --strict` y change archivado — evidencia: `openspec validate --all --strict`; archivado en este commit
- [x] 3.6 RQ-037 en ✅ en `docs/REQUIREMENTS.md` — evidencia: fila RQ-037 en ✅
- [x] 3.7 PR con `Closes #41` y CI en verde — evidencia: PR #47, CI en verde
