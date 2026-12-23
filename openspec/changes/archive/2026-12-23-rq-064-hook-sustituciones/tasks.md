# Tasks

## 1. Hook

- [x] 1.1 Tests en `src/claude-permissions.test.ts`: las cinco formas y cada escenario del delta preguntan, las sustituciones corrientes no, y un `deny` se mantiene. Verificación: fallan antes de 1.2 y pasan después. Evidencia: dos tests nuevos; antes del arreglo fallaba el de las formas dudosas, después pasan.
- [x] 1.2 Marcar la duda en `scan()` de `guard.mjs`, con su cabecera y el mensaje al día. Verificación: `npm run check`. Evidencia: `npm run check` en verde.
- [x] 1.3 Comparar el hook de `main` y el nuevo sobre los comandos de las sesiones reales: ninguno queda menos estricto y se anota cuántas preguntas nuevas hay respecto de la rama de RQ-063. Verificación: las dos cifras en la evidencia. Evidencia: 29 297 comandos distintos; 0 menos estrictos que `main` o que RQ-063 y 0 preguntas nuevas.

- [x] 1.4 Cerrar S1 a S6 de la revisión, con sus tests, y repetir la medición. Evidencia: los ejemplos nuevos fallaban antes y pasan después; 29 358 comandos, 0 menos estrictos que `main` o que RQ-063 y 1 pregunta nueva; `npm run check` en verde. Tras cerrar S7 y S8 (06b32e4): 29 394 comandos, 0 menos estrictos y la misma pregunta nueva.

## 2. Estándar

- [x] 2.1 Agregar el límite en `standards/security.md`. Verificación: `npm run check`. Evidencia: viñeta «Sustituciones en el hook»; `npm run check` en verde.

## 3. Definición de terminado

- [x] 3.1 Tests automáticos de la lógica central y del comportamiento clave. Evidencia: tests de 1.1.
- [x] 3.2 `npm run check` en verde. Evidencia: `npm run check` en verde.
- [x] 3.3 `/revisar-cambio`: código y seguridad, con `review.md` y la decisión de cada hallazgo. Evidencia: tres rondas en `review.md`, todos los hallazgos con decisión.
- [x] 3.4 Probado: el hook contra bash y zsh con órdenes inofensivas, e instalado en un home desechable. Evidencia: las cinco formas, con `echo` en bash 3.2 y zsh 5.9: el hook pregunta en todas. `ia_dev setup --agente claude-code --yes` y `doctor` en un home desechable: todo al día y `guard.mjs` idéntico.
- [x] 3.5 `openspec validate --strict` y change archivado en el mismo PR. Evidencia: `openspec validate --all --strict` y este archivado.
- [x] 3.6 RQ-064 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila en ✅.
- [x] 3.7 PR con `Closes #106` y `Closes #105` y CI en verde; el merge es de Diego. Evidencia: PR #107 con `Closes #105` y `#106`, CI en verde; el merge queda para Diego.
