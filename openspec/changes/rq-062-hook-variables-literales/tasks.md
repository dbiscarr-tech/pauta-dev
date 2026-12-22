# Tasks

## 1. Hook

- [ ] 1.1 Tests en rojo en `src/claude-permissions.test.ts` con cada escenario del delta (los que preguntan, niegan y los que no); los casos actuales no cambian
- [ ] 1.2 Resolución en `guard.mjs` según las decisiones 1 y 2, con la cabecera del archivo al día; 1.1 en verde

## 2. Reglas

- [ ] 2.1 `standards/security.md` («Agentes de código»): la excepción y lo que no cubre, con ancla en `src/content.test.ts`; `global/METODO.md` sin tocar

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable sin `CLAUDE_CONFIG_DIR`, y el hook instalado probado con una línea que debe preguntar y otra que no
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-062 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #104` y CI en verde
