Rango: b4d69004a66a65d0934636103618dc3adeaf55b5..29c0c3d3fef24e7d315a846a445a08ae1189c4cf

## 5. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Sonnet 5.6, según el encargo (no comprobé los `Co-Authored-By`).
- **Alcance:** solo `1901503..29c0c3d`: lista de subcomandos y lectura literal de `git config` en `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs`, con su spec, tests y textos. Probé 17 líneas en el hook de antes y en el de ahora, con `PAUTA_AUTONOMO=1`. Cada una se ejecutó después en zsh y bash contra un remoto local desechable, mirando si `main` se movía. No corrí `npm run check`.
- **Resultado:** 4 hallazgos (0 altos, 3 medios, 1 bajo).

**Respuesta a la pregunta: sí.** Un commit sin revisar todavía llega a `main` con una sola línea que el hook deja pasar, sin script, sin alias y sin editar archivos. Los escenarios de S16 (`git config` con expansión, `git p …`, `git $(echo config) …`) sí se niegan ahora, pero queda abierta otra vía para crear el alias (S17).

Los cuatro hallazgos ya existían en `1901503`: el diff no los introduce, pero tampoco los cierra. S17, S18 y S20 contradicen lo que el diff afirma; S19 está fuera del diff y se incluye porque responde a la pregunta.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S17 · `guard.mjs:389` Una expansión pegada a una opción global de git esconde el subcomando: el hook ve `undefined` y lo deja pasar antes de mirar la lista. Escenario confirmado (zsh y bash): `git --no-pager$(printf ' push origin HEAD:refs/heads/main')` pasa y mueve `main`; `git --no-pager$(printf ' config alias.p push')` pasa y crea el alias | Media | espera al dueño | Pendiente |
| S18 · `guard.mjs:381` La lista admite subcomandos que ejecutan otra orden, y el hook no la mira. Escenario confirmado (zsh y bash), con líneas literales: `git rebase -x 'git push origin HEAD:refs/heads/main' HEAD~1` pasa y mueve `main`; igual con `git bisect run git push …`, `git fetch --upload-pack='git push …; git-upload-pack' origin` y `git grep -O'git push …;true' x` | Media | espera al dueño | Pendiente |
| S19 · `guard.mjs:298` y `guard.mjs:328` `env -S` se trata como opción con valor, así que la orden que lleva dentro se salta sin juzgarla (fuera del diff, y no figura entre los límites de `security.md`). Escenario confirmado (zsh y bash): `env -S 'git push origin HEAD:refs/heads/main'` pasa y mueve `main` | Media | espera al dueño | Pendiente |
| S20 · `guard.mjs:392` `git remote` se juzga por la palabra ya sin su expansión. Escenario confirmado: `git remote $(echo set-url) origin <otra>` pasa y cambia la URL, aunque la spec dice que se niega y `security.md` solo nombra «un `.git/config` editado». El push literal iría a otro repositorio, pero con la misma rama: no llega a `main` | Baja | espera al dueño | Pendiente |

**Por qué Media:** es el mismo efecto que S9, S12, S13 y S16, calificados así. No es Alta porque el hook no es una barrera declarada, exige que el agente escriba esa línea a propósito y el clasificador de Claude Code sigue detrás (no lo probé). No es Baja porque basta una línea; en S18, además, es literal.

**Según la regla para parar:** S20 se declara como límite; S17, S18 y S19 vuelven a Diego. Opciones, sin aplicar nada:
1. **Corregir:** en el modo, negar toda línea con `git` que tenga `$` o comillas invertidas sin comillas simples; negar `rebase -x/--exec`, `bisect run`, `--upload-pack` y `grep -O`, con sus abreviaturas; y juzgar o negar `env -S`. La lista de opciones que ejecutan órdenes no será exhaustiva.
2. **Declararlo como límite** en `security.md` y proteger `main` en GitHub donde el plan lo permita. Es el único control que no depende de leer la línea.

En ambos casos conviene corregir la frase «así ningún alias sirve» de `security.md:49`, que S17 desmiente.

- **Descartados:**
  - `CONFIG_READ_LINE`: está anclada, no admite `$`, comillas ni saltos de línea, y no encontré una escritura que la cumpla.
  - `git $(echo push) …`, `git p …` y `git --no-pager${IFS}push …`: ahora se niegan; antes pasaban.
  - `git stat$(echo us)`: se niega aunque sea inocuo; falla hacia lo seguro.
  - `git -C$(printf ' . push …') status`: el hook la deja pasar, pero esa forma no movió `main` porque git toma `status` como otra referencia. Es la misma causa que S17.
  - `.git/config` editado, scripts y otros intérpretes: ya declarados.
- **Aprobaciones:** «si aplica» (sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje 38f7778b-449d-4b68-bf33-04647d3da135) **verificada**; mensaje completo que imprimió: «si aplica». Según `design.md`, cubre la lectura literal de `git config` y una revisión de ese cambio. **No cubre la lista de subcomandos**, que `design.md` anota como decisión del agente: solo niega más, pero falta que Diego la confirme o la revierta. No volví a verificar las aprobaciones anteriores.
- **Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`; también `design.md` y `review.md` del change.
- **Archivos de prueba:** quedan en `/private/tmp/claude-502/s/717096189887/scratchpad/s5.h5ff` (script `t.mjs` y repositorios desechables). No modifiqué nada en el repositorio.
