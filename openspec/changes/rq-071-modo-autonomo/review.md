# Revisiones de RQ-071

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...d2b0fce079691d1aa6b38e25ac72676d6cd3e926`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** hook, tests, reglas, specs y CI del diff.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`, `method-change-types.md`, `method-unattended.md`.
- **Resultado:** 4 hallazgos (0 altos, 2 medios, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `standards/method-autonomous.md:36` El rango de `/revisar-cambio` es `merge-base main HEAD`. Escenario: tras mergear A a `integracion`, la revisión de B incluye A | Media | espera al dueño | Corregido: en modo autónomo el rango sale de `origin/integracion` (skill, anexo y test) |
| C2 · `guard.mjs:629` No se exige que haya corrido el CI (duplica S2). Escenario: solo el estado de Vercel en verde y el hook deja mergear sin tests | Media | espera al dueño | Corregido: se exige el job `check` (con S2) |
| C3 · `guard.mjs:543` Toda palabra que empieza por `PAUTA_AUTONOMO=` cuenta como activación. Escenario: `grep -rn PAUTA_AUTONOMO= standards` pregunta, y en el modo se niega | Baja | delegable | Corregido: solo cuenta lo que asigna la variable (con S5) |
| C4 · `guard.mjs:629` Un check `SKIPPED` o `NEUTRAL` bloquea el merge. Escenario: un job condicional saltado detiene la cola | Baja | espera al dueño | Se deja como está: falla hacia lo seguro |

- **Descartados:** en `review-raw/1-codigo.md`.

C3 no se corrigió de forma delegada: toca la misma línea que S1 y S5. Lo decidió el dueño (aprobación en `design.md`).

## 1. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...d2b0fce079691d1aa6b38e25ac72676d6cd3e926`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** diff completo; `guard.mjs` probado antes y después con un `gh` simulado y repositorios temporales; sin llamadas reales a GitHub.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`, `method-unattended.md`.
- **Resultado:** 7 hallazgos (0 altos, 4 medios, 3 bajos).
- **Aprobaciones:** las dos de `design.md` verificadas (salida 0): «Apruebo, y revisa cuales de las propuestas deberian estar en la metodologia general» y «si, de acuerdo.». Ninguna acepta los riesgos de abajo.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `guard.mjs:543` El retorno por `PAUTA_AUTONOMO=` convierte «deny» en «ask», también sin el modo. Escenario: `PAUTA_AUTONOMO=1 git push --force origin main` | Media | espera al dueño | Corregido: el «deny» del comando gana |
| S2 · `guard.mjs:630` Basta cualquier check exitoso, no el del CI (duplica C2). Escenario: solo `Vercel: SUCCESS` | Media | espera al dueño | Corregido: se exige el job `check` |
| S3 · `guard.mjs:609` El push a `integracion` confía en el `origin/main` local. Escenario: `git update-ref` o `git tag origin/main HEAD` y un commit sin revisión llega a `integracion` | Media | espera al dueño | Corregido: ref completo y comparación con `git ls-remote` |
| S4 · `guard.mjs:551` La configuración de git puede llevar el push de una rama de trabajo a `main`. Escenario: `git config remote.origin.push refs/heads/feat/x:refs/heads/main` | Media | espera al dueño | Corregido: en el modo se niega cambiar el destino del push |
| S5 · `guard.mjs:543` Hay formas de poner la variable que el hook no ve. Escenario: `PAUTA_AUTONOMO+=1 claude`, `claude --settings`, `launchctl setenv`, o un `.claude/settings.json` de terceros | Baja | espera al dueño | Corregido: `+=`, `--settings` y `launchctl`; el resto, declarado en `security.md` |
| S6 · `standards/method-autonomous.md:18` No se aparcan cambios al CI ni a controles de seguridad. Escenario: un requerimiento quita el escáner y se mergea | Baja | espera al dueño | Corregido: CI, controles, hooks y reglas te esperan |
| S7 · `guard.mjs:618` El hook no mira `reviewDecision`. Escenario: un PR con «Request changes» se mergea | Baja | espera al dueño | Corregido: se niega con cambios pedidos |

- **Descartados:** en `review-raw/1-seguridad.md`.

## 2. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...fd8afe7c8d3456681299cc30b62a98d0f5b23800`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** las correcciones de la primera ronda.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`.
- **Resultado:** 5 hallazgos (0 altos, 0 medios, 4 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C5 · La spec y la propuesta no tenían la quinta causa de aparcado. Escenario: quitar el escáner del CI cumplía la spec y no el anexo | Baja | delegable | Corregido (delegado): spec y propuesta; `npm run check` |
| C6 · `guard.mjs:375` En el modo se niegan lecturas de `git config` sin `--get`. Escenario: `git config remote.origin.url` | Baja | delegable | Corregido: pasan las lecturas claras (con S9) |
| C7 · `security.md:83` La base del rango también puede ser la de `origin/integracion`. Escenario: el límite declarado parecía más estricto | Info | delegable | Corregido (delegado): `security.md` y nombre del test; `npm run check` |
| C8 · `guard.mjs:664` `reviewDecision` puede venir vacío sin protección (plausible). Escenario: cambios pedidos y el merge pasa | Baja | espera al dueño | Corregido: se miran también las revisiones (con S11) |
| C9 · `guard.mjs:376` El upstream de la rama con `push.default=upstream` puede desviar el push (plausible). Escenario: `git push origin feat/x` llega a `integracion` | Baja | espera al dueño | Corregido: con `push.default=upstream` se niega el push |

- **Descartados:** en `review-raw/2-codigo.md`.

C6 no se corrigió de forma delegada: toca la misma línea que S9. Lo decidió el dueño (aprobación en `design.md`).

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...fd8afe7c8d3456681299cc30b62a98d0f5b23800`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** las correcciones de la primera ronda, probadas con JSON, `gh` simulado y repositorios locales.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`.
- **Resultado:** 4 hallazgos (0 altos, 2 medios, 2 bajos). Cerrados: S1, S2, S6 y S7. En parte: S3, S4 y S5.
- **Aprobaciones:** las tres de `design.md` verificadas (salida 0). Ninguna cubre S8 a S11.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S8 · `guard.mjs:649` `ls-remote` compara por el final del nombre. Escenario: una rama `feat/refs/heads/main` hace pasar un commit sin revisión a `integracion` | Media | espera al dueño | Corregido: solo la línea del ref `refs/heads/main` |
| S9 · `guard.mjs:371` Un `git config` que escribe pasa si lleva `list` o `get`; `git subtree push` no se juzga. Escenario: `git config remote.origin.push refs/heads/feat/x:refs/heads/main list` | Media | espera al dueño | Corregido: solo lecturas claras de `git config`; se niega `subtree push` |
| S10 · `guard.mjs:538` No se ve la asignación tras un programa no reconocido. Escenario: `caffeinate -i env PAUTA_AUTONOMO=1 claude` | Baja | espera al dueño | Corregido: cuenta toda asignación salvo en búsquedas |
| S11 · `guard.mjs:664` `reviewDecision` puede venir vacío (plausible). Escenario: cambios pedidos y el merge pasa | Baja | espera al dueño | Corregido: se miran también las revisiones |

- **Descartados:** en `review-raw/2-seguridad.md`.

## 3. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...a082c698b9f7f126d64825fcafc6d8de69dc0f8a`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** las correcciones de la segunda ronda.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`.
- **Resultado:** 3 hallazgos (2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C10 · `guard.mjs:549` Una palabra que empieza por la asignación cuenta aunque sea texto. Escenario: `git commit -m 'PAUTA_AUTONOMO=1 …'` se niega en el modo | Baja | espera al dueño | Se deja como está: declarado como límite en `security.md` (regla para parar aprobada) |
| C11 · `guard.mjs:683` Una revisión de comentario posterior puede tapar el pedido de cambios (plausible). Escenario: el merge pasa | Baja | espera al dueño | Se deja como está: declarado como límite en `security.md` (regla para parar aprobada) |
| C12 · `specs/autonomous-mode/spec.md:21` El escenario dice «cuatro» y son cinco. Escenario: la spec viva queda mal | Info | delegable | Corregido (delegado): título del escenario; `npm run check` |

- **Descartados:** en `review-raw/3-codigo.md`.

## 3. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...a082c698b9f7f126d64825fcafc6d8de69dc0f8a`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** las correcciones de la segunda ronda, probadas con JSON, `gh` simulado y un remoto local.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`.
- **Resultado:** 4 hallazgos (0 altos, 2 medios, 2 bajos).
- **Aprobaciones:** la de la segunda revisión verificada (salida 0).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S12 · `guard.mjs:374` No se ve `git symbolic-ref`. Escenario: `feat/x` apunta a `main` y `git push origin feat/x` sube a `main` un commit sin revisar | Media | espera al dueño | Corregido: el push de rama exige destino completo |
| S13 · `guard.mjs:381` La lectura «una clave sola» acepta una expansión que el shell parte. Escenario: `git config remote.origin.push$(printf ' …:refs/heads/main')` escribe el refspec | Media | espera al dueño | Corregido: el push de rama exige destino completo; la escritura disfrazada queda declarada en `security.md` |
| S14 · `guard.mjs:683` Solo se mira la última revisión de cada persona. Escenario: pedir cambios y comentar después deja mergear | Baja | espera al dueño | Se deja como está: declarado como límite en `security.md` (regla para parar aprobada) |
| S15 · `guard.mjs:542` Asignaciones no vistas: `for`, `${…:=1}`, `((…))`. Escenario: se pone la variable sin preguntar | Baja | espera al dueño | Se deja como está: declarado como límite en `security.md` (regla para parar aprobada) |

- **Descartados:** en `review-raw/3-seguridad.md`.

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...75b67aaeb7ac506ba415eed53d82098410a919ef`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** solo el push con destino completo (`4a2cbb9..75b67aa`).
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`.
- **Resultado:** 1 hallazgo (1 medio). S12 cerrado; S13 cerrado para el push literal.
- **Aprobaciones:** la del push con destino completo verificada (salida 0).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S16 · `guard.mjs:381` Una clave sola con expansión sigue pasando y puede crear un alias de git. Escenario: `git config alias.p$(printf ' push')` y luego `git p origin HEAD:refs/heads/main` | Media | espera al dueño | Corregido: lectura literal de `git config` (aprobado) y lista de subcomandos (decisión del agente, en `design.md`) |

- **Descartados:** en `review-raw/4-seguridad.md`.

## 5. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...29c0c3d3fef24e7d315a846a445a08ae1189c4cf`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** la lista de subcomandos y la lectura literal de `git config`.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`.
- **Resultado:** 4 hallazgos (3 medios, 1 bajo). Un commit sin revisar todavía puede llegar a `main` con una línea permitida.
- **Aprobaciones:** «si aplica» verificada (salida 0); no cubre la lista de subcomandos.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S17 · `guard.mjs:389` Una expansión pegada a una opción global de git esconde el subcomando. Escenario: `git --no-pager$(printf ' push origin HEAD:refs/heads/main')` | Media | espera al dueño | Se deja como está: declarado como límite; `main` protegida es la barrera |
| S18 · `guard.mjs:381` Subcomandos permitidos ejecutan otra orden. Escenario: `git rebase -x 'git push origin HEAD:refs/heads/main' HEAD~1` | Media | espera al dueño | Se deja como está: declarado como límite; `main` protegida es la barrera |
| S19 · `guard.mjs:298` `env -S` salta la orden que lleva dentro, en cualquier modo. Escenario: `env -S 'git push origin HEAD:refs/heads/main'` | Media | espera al dueño | Corregido: `env -S` pregunta |
| S20 · `guard.mjs:392` `git remote` disfrazado cambia la URL. Escenario: `git remote $(echo set-url) origin <otra>` | Baja | espera al dueño | Se deja como está: declarado como límite; `main` protegida es la barrera |

- **Descartados:** en `review-raw/5-seguridad.md`.

## 6. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `b4d69004a66a65d0934636103618dc3adeaf55b5...b97d372895881d230adfc4814978bf232f600bbc`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`).
- **Alcance:** la exigencia de `main` protegida, `env -S` y los textos.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`.
- **Resultado:** 4 hallazgos (1 medio, 3 bajos).
- **Aprobaciones:** la de los cuatro puntos verificada (salida 0).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S21 · `security.md:49` Es falso que saltarse el hook no llegue a `main` protegida. Escenario: con el token del dueño se mergea un PR a `main` o se quita la protección | Media | espera al dueño | Corregido: los textos dicen qué frena la protección y qué no |
| S22 · `guard.mjs:694` No se miran las excepciones de la protección. Escenario: la cuenta está en la lista y entra sin PR | Baja | espera al dueño | Se deja como está: declarado como límite en `security.md` (regla para parar) |
| S23 · `security.md:49` La reescritura borró límites ya declarados. Escenario: dos decisiones citan una declaración que no existe | Baja | espera al dueño | Corregido: límites restituidos en `security.md` |
| S24 · `guard.mjs:585` No se reconoce `--split-string` abreviado. Escenario: `env --split='git push origin main'` | Baja | espera al dueño | Se deja como está: declarado como límite en `security.md` (regla para parar) |

- **Descartados:** en `review-raw/6-seguridad.md`.
