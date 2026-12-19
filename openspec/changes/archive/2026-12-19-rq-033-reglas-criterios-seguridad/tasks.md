# Tasks

## 1. Reglas

- [x] 1.1 Análisis o decisión en `global/METODO.md` («Change types»), con su ancla en `src/content.test.ts`; `npm test` en verde — `npm test` en verde, test en `src/content.test.ts`
- [x] 1.2 Aprobación de la revisión de seguridad sin contexto limpio en `global/METODO.md` (punto 3 y «Automatic mode») y `skills/revisar-cambio/SKILL.md`, con anclas; `npm test` en verde — `npm test` en verde, test en `src/content.test.ts`
- [x] 1.3 Tipo de agente del recorrido en `skills/disenar-interfaz/SKILL.md` (tipo restringido y aviso de datos), con ancla; `npm test` en verde — `npm test` en verde, test en `src/content.test.ts`
- [x] 1.4 Informes nombrados en «Tools by role» de `global/METODO.md`, con un test que los compare con las skills; `npm test` en verde — `npm test` en verde, test en `src/content.test.ts`

## 2. Verificación de estándares

- [x] 2.1 Excepciones: la revisión de seguridad comprueba que cada excepción del diff diga quién la aprueba y tenga esa aprobación — comprobado en la revisión de seguridad (`review.md`, sección 2): cumple
- [x] 2.2 Solo lectura: la revisión de seguridad comprueba el tipo pedido y el aviso de datos en cada encargo que cambie el diff — comprobado en la revisión de seguridad (`review.md`, sección 2): cumple

## 3. Definición de terminado

- [x] 3.1 Tests de las reglas nuevas en `src/content.test.ts` — cuatro tests «RQ-033»
- [x] 3.2 `npm run check` en verde — lint, typecheck, test y build en verde
- [x] 3.3 `/revisar-cambio` con código y seguridad — `review.md`: 9 hallazgos, todos decididos
- [x] 3.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR` — `env -i`, `--agente claude-code`: 38 archivos, «Everything is up to date» (salida 0), reglas nuevas presentes en la copia
- [x] 3.5 `openspec validate --strict` y change archivado — `validate --all --strict` en verde
- [x] 3.6 RQ-033 en ✅ en `docs/REQUIREMENTS.md` — fila actualizada
- [x] 3.7 PR con `Closes #30` y CI en verde — PR #36, check en verde
