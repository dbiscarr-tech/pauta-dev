# Tasks

## 1. Hook

- [x] 1.1 Tests en rojo en `src/claude-permissions.test.ts`: las secuencias aprobadas del spec no preguntan; cada variante con `;`, `||`, tubería, `>`, `$`, comilla invertida, salto de línea, heredoc, push no último, push a otra rama o remoto, `--force` y `+refspec` sigue preguntando o negándose
  - Evidencia: los casos nuevos fallaron antes del cambio (`git commit -m "x" && git push …` daba «ask» y se esperaba «none»); 25 casos «ask», 3 «deny» y 9 «none» nuevos
- [x] 1.2 Ampliar `WORK_PUSH` en `agentes/claude-code/permisos/hooks/guard.mjs` según la decisión 1 del design; los tests de 1.1 en verde y los existentes ajustados solo en lo que el spec cambia (`git commit -m x && git push origin feat/x` ya no pregunta)
  - Evidencia: `WORK_PUSH` ampliado en `guard.mjs`; `node --test src/claude-permissions.test.ts` en verde (5 de 5); el caso `git commit -m x && git push …` pasó de «ask» a «none» solo con el mensaje entre comillas

## 2. Reglas

- [x] 2.1 Ajustar la frase del hook en `global/METODO.md` («One action per command») y la entrada de `standards/security.md`; `src/content.test.ts` en verde
  - Evidencia: frase del hook en la viñeta «One action per command» de `global/METODO.md` y viñeta «Hook ampliado» en `standards/security.md` (reemplaza el «Descartado»); `node --test src/content.test.ts` en verde (54 de 54, incluido el límite de 32 KiB)

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad, porque cambia permisos de agentes) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`, y el hook instalado se prueba con una línea aprobada y una que debe preguntar
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-052 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #81` y CI en verde
