# Tasks

## 1. Hook

- [x] 1.1 Tests en `src/claude-permissions.test.ts`: las ocho formas comprobadas y cada escenario del delta preguntan, los heredoc corrientes no, y un `deny` se mantiene. Verificación: fallan antes de 1.2 y pasan después. Evidencia: dos tests nuevos; antes del arreglo fallaban con `E"F"`, después pasan.
- [x] 1.2 Marcar la duda en `scan()` y sumarla en `decide()` de `guard.mjs`, con su cabecera al día. Verificación: `npm run check`. Evidencia: `npm run check` en verde.
- [x] 1.3 Comparar el hook de `main` y el nuevo sobre los comandos de las sesiones reales: ninguno queda menos estricto y se anota cuántas preguntas nuevas hay. Verificación: las dos cifras en la evidencia. Evidencia: 28 937 comandos distintos (7 149 con `<<`); 0 menos estrictos y 2 preguntas nuevas, ambas por un cuerpo sin comillas con líneas terminadas en `\`.

## 2. Estándar

- [x] 2.1 Agregar el límite en `standards/security.md`. Verificación: `npm run check`. Evidencia: viñeta «Heredoc en el hook»; `npm run check` en verde.

## 3. Definición de terminado

- [x] 3.1 Tests automáticos de la lógica central y del comportamiento clave. Evidencia: tests de 1.1.
- [x] 3.2 `npm run check` en verde. Evidencia: `npm run check` en verde.
- [x] 3.3 `/revisar-cambio`: código y seguridad, con `review.md` y la decisión de cada hallazgo. Evidencia: tres rondas en `review.md`, todos los hallazgos con decisión.
- [x] 3.4 Probado: el hook contra bash y zsh con órdenes inofensivas. Evidencia: las ocho formas, con `echo` en bash y zsh: bash ejecuta las ocho, zsh tres, y el hook pregunta en todas. `ia_dev setup --agente claude-code` y `doctor` en un home desechable: todo al día y `guard.mjs` idéntico.
- [x] 3.5 `openspec validate --strict` y change archivado en el mismo PR. Evidencia: `openspec validate --all --strict` y este archivado.
- [x] 3.6 RQ-063 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila en ✅.
- [x] 3.7 PR con `Closes #105` y CI en verde; el merge es de Diego. Evidencia: PR #107 con `Closes #105` y `#106`, CI en verde; el merge queda para Diego.
