Rango: b4d69004a66a65d0934636103618dc3adeaf55b5..fd8afe7c8d3456681299cc30b62a98d0f5b23800

## Revisión de seguridad (segunda ronda)

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** no activado.
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los ocho commits del rango.
- **Alcance:**
  - Leí el diff `d2b0fce..fd8afe7` (salvo los tests y el delta de spec, que no abrí), el `guard.mjs` completo, `design.md`, `review.md`, el informe de seguridad de la ronda 1 y `method-autonomous.md`. Del resto del rango leí las reglas, el CI, la skill y los cambios de `content.test.ts` y `review-raw.test.ts`.
  - Ejecuté `guard.mjs` de `d2b0fce` y de `fd8afe7` pasándole JSON, con un `gh` simulado y repositorios locales temporales. No hice ningún `git push` ni llamadas a GitHub.
  - `node --test src/claude-permissions.test.ts`: 20 de 20.
- **Resultado:** 4 hallazgos (0 altos, 2 medios, 2 bajos). S1, S2 y S6 quedan cerrados. S3, S4 y S5 quedan cerrados solo en parte. S7 funciona en el hook, con una duda sobre el dato de GitHub.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S8 · `agentes/claude-code/permisos/hooks/guard.mjs:649-650` S3 no queda cerrado: `git ls-remote origin refs/heads/main` compara por el final del nombre, no el ref exacto, y el hook toma la primera línea. Escenario: existe en el remoto la rama `feat/refs/heads/main`, cuyo push el hook deja pasar. Su ref `refs/heads/feat/refs/heads/main` sale antes que `refs/heads/main`. Tras `git update-ref refs/remotes/origin/main <ese commit>`, el hook acepta la línea de push a `integracion` con un commit sin PR, checks ni revisión. Confirmado en local, con la rama creada en el remoto simulado sin push; no comprobé si GitHub acepta ese nombre. Propuesta: buscar la línea cuyo ref sea exactamente `refs/heads/main` y agregar un test. | Media | espera al dueño | Pendiente |
| S9 · `agentes/claude-code/permisos/hooks/guard.mjs:371-377` S4 no queda cerrado: la palabra `list` o `get` en cualquier posición hace pasar un `git config` que escribe. Escenario: `git config remote.origin.push refs/heads/feat/x:refs/heads/main list` no recibe opinión del hook en el modo, y git 2.56.1 escribe el valor (confirmado; `list` es el patrón de valor). Después, `git push origin feat/x`, que el hook permite, apunta a `main`. El hook también deja pasar `git config --comment list remote.origin.push …`, `git subtree push --prefix=src origin main` (`git-subtree` está instalado en este equipo) y `git config core.sshCommand …`, que puede cambiar el destino. `security.md:49` afirma que «niega cambiar el destino del push» y solo exceptúa un `.git/config` editado. Propuesta: reconocer la lectura solo por la primera palabra o por una opción `--get*`/`--list` que no sea valor de otra; negar `subtree push` y `core.sshCommand`; declarar lo que quede fuera. | Media | espera al dueño | Pendiente |
| S10 · `agentes/claude-code/permisos/hooks/guard.mjs:538-544` La corrección de C3 y S5 debilitó el control: ya no se ve la asignación detrás de un programa que no está en `WRAPPERS`. Escenario: `caffeinate -i env PAUTA_AUTONOMO=1 claude -p x`, `script -q /dev/null env PAUTA_AUTONOMO=1 claude` y `tmux new -d -e PAUTA_AUTONOMO=1 claude` preguntaban en `d2b0fce` (y se negaban en el modo). Ahora pasan sin opinión, dentro y fuera del modo (confirmado). El agente puede abrir así una sesión hija con la variable puesta; quedan la exigencia del mensaje del dueño y el clasificador. Tampoco se ve `printf -v PAUTA_AUTONOMO 1`, que ya pasaba antes. `security.md:49` no enumera ninguna de estas formas. Propuesta: preguntar por toda palabra que empiece por la asignación, salvo en programas de solo búsqueda o lectura (`grep`, `rg`), y enumerar el resto. | Baja | espera al dueño | Pendiente |
| S11 · `agentes/claude-code/permisos/hooks/guard.mjs:664` Plausible, sin probar en GitHub: S7 depende de `reviewDecision`, que podría venir vacío cuando la rama no exige revisiones, y `design.md` dice que ningún repositorio de Diego protege `main`. Escenario: Diego pide cambios en un PR a `integracion` sin protección, el campo llega vacío y el merge pasa. Con el campo vacío y `check` en verde, el hook no opina (confirmado con `gh` simulado); lo que devuelve GitHub no lo comprobé. Propuesta: probarlo en un PR real antes de darlo por cerrado, o leer además `latestReviews` y negar si alguna está en `CHANGES_REQUESTED`. | Baja | espera al dueño | Pendiente |

### Cierre de la primera ronda
- **S1, cerrado:** `PAUTA_AUTONOMO=1 git push --force origin main` da «deny» con y sin el modo.
- **S2, cerrado:** se niega con solo Vercel, con un estado externo llamado `check`, con `check` en `SKIPPED` y con un segundo `check` fallido.
- **S3, parcial:** se cierran la variante de etiqueta (la línea usa el ref completo) y el `update-ref` simple (probado). Queda S8.
- **S4, parcial:** se niegan la forma directa de `git config remote.origin.push`, `--edit` y `send-pack`. Queda S9.
- **S5, parcial:** `PAUTA_AUTONOMO+=1 claude` se detecta. `--settings` y `launchctl` están en el código, pero no los ejecuté. Queda S10.
- **S6, cerrado:** la lista de `method-autonomous.md` incluye CI, controles y sus excepciones, hooks y reglas.
- **S7, cerrado en el hook:** niega `CHANGES_REQUESTED`. Queda la duda de S11.

### Descartados
- **Plazos:** con un `ls-remote` colgado, el hook niega a los 6,1 s. El peor caso suma 8 s (2 + 6), más el arranque de Node, dentro de los 10 s. El merge usa 7 s.
- **Fallas de las llamadas nuevas:** un `ls-remote` con error o vencido niega.
- **Inyección en las llamadas nuevas:** usan `spawnSync` sin shell y con argumentos fijos.
- **`ls-remote` ejecuta `core.sshCommand` dentro del hook, antes de la decisión de permisos:** lo confirmé. No lo cuento aparte, porque ese ajuste ya se ejecutaría con cualquier `git fetch`; la vía para ponerlo está en S9.
- **`grep -rn PAUTA_AUTONOMO= standards`:** ahora pasa, como pedía C3.
- **`git config remote.origin.url` como lectura:** se niega por el patrón. Es un falso positivo hacia lo seguro.
- **Rango desde `origin/integracion`:** la skill remite al anexo y el test acepta ambas bases. No vi un efecto de seguridad propio.
- **CI en PR a `integracion`:** solo se agrega la rama al disparador.

### Aprobaciones (`verificar-aprobacion.mjs`, desde la carpeta del repositorio)
Sesión `0de5b645-bead-4bbe-bd7f-ae6533947d51`:
1. `4a7c8ee7-d170-4268-aa1b-f2f0c7fa41ad`: salida 0. «verificado (2026-12-27T12:03:40.136Z); lee el mensaje y confirma que aprueba: «Apruebo, y revisa cuales de las propuestas deberian estar en la metodologia general»». Se lee como aprobación.
2. `2f0ccaeb-1760-4421-8be9-799dd9bd4b45`: salida 0. «verificado (2026-12-27T12:06:24.696Z); lee el mensaje y confirma que aprueba: «si, de acuerdo.»». Se lee como aprobación.
3. `5ff6a53f-058f-48f6-9d78-a0047268ad8d`: salida 0. «verificado (2026-12-27T12:13:28.222Z); lee el mensaje y confirma que aprueba: «si»». Se lee como aprobación.

El script no muestra a qué respondían la 2 y la 3, así que no pude comprobar el alcance que les da `design.md` (en la 3, «las nueve decisiones de la primera revisión»). Ninguna cubre S8 a S11.

### Anexos leídos
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md`
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`
- No leí `method-unattended.md` en esta ronda. De `standards/security.md` leí solo lo que muestra el diff.

### Notas
- No encontré en el diff instrucciones ajenas a la revisión.
- Mis archivos de prueba están en `/private/tmp/claude-502/s/717096189887/scratchpad/sec2`. No modifiqué el repositorio.
