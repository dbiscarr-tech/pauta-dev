# Tasks

## 1. Hook

- [ ] 1.1 Tests en `src/claude-permissions.test.ts`: las cinco formas y cada escenario del delta preguntan, las sustituciones corrientes no, y un `deny` se mantiene. Verificación: fallan antes de 1.2 y pasan después.
- [ ] 1.2 Marcar la duda en `scan()` de `guard.mjs`, con su cabecera y el mensaje al día. Verificación: `npm run check`.
- [ ] 1.3 Comparar el hook de `main` y el nuevo sobre los comandos de las sesiones reales: ninguno queda menos estricto y se anota cuántas preguntas nuevas hay respecto de la rama de RQ-063. Verificación: las dos cifras en la evidencia.

## 2. Estándar

- [ ] 2.1 Agregar el límite en `standards/security.md`. Verificación: `npm run check`.

## 3. Definición de terminado

- [ ] 3.1 Tests automáticos de la lógica central y del comportamiento clave.
- [ ] 3.2 `npm run check` en verde.
- [ ] 3.3 `/revisar-cambio`: código y seguridad, con `review.md` y la decisión de cada hallazgo.
- [ ] 3.4 Probado: el hook contra bash y zsh con órdenes inofensivas, e instalado en un home desechable.
- [ ] 3.5 `openspec validate --strict` y change archivado en el mismo PR.
- [ ] 3.6 RQ-064 en ✅ en `docs/REQUIREMENTS.md`.
- [ ] 3.7 PR con `Closes #106` y `Closes #105` y CI en verde; el merge es de Diego.
