# Tasks

RQ-062 descartado (2026-12-22): las tareas marcadas se hicieron y su código se retiró; las demás no se harán.

## 1. Hook

- [x] 1.1 Tests en rojo en `src/claude-permissions.test.ts` con cada escenario del delta (los que preguntan, niegan y los que no); los casos actuales no cambian
  - Evidencia: los casos nuevos fallaron antes del cambio (`none` y `deny` daban `ask`; 2 tests en rojo); los casos anteriores no cambiaron
- [x] 1.2 Resolución en `guard.mjs` según las decisiones 1 y 2, con la cabecera del archivo al día; 1.1 en verde
  - Evidencia: `resolveLiteral` en `guard.mjs`; `node --test src/claude-permissions.test.ts` en verde. Con la forma cerrada (31c6cfc), al repetir contra el hook los 678 comandos de glpi quedan 2 preguntas por expansión

## 2. Reglas

- [x] 2.1 `standards/security.md` («Agentes de código»): la excepción y lo que no cubre, con ancla en `src/content.test.ts`; `global/METODO.md` sin tocar
  - Evidencia: excepción y límites en `standards/security.md`, ancla en `src/content.test.ts`; `METODO.md` sin tocar

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave
  - Evidencia: cada escenario del delta tiene su caso en `claude-permissions.test.ts`
- [x] 3.2 `npm run check` en verde
  - Evidencia: `npm run check` en verde, 359 de 359
- [ ] 3.3 `/revisar-cambio` (código y seguridad) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable sin `CLAUDE_CONFIG_DIR`, y el hook instalado probado con una línea que debe preguntar y otra que no
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-062 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #104` y CI en verde
