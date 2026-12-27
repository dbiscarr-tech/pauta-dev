Rango: b4d69004a66a65d0934636103618dc3adeaf55b5..b97d372895881d230adfc4814978bf232f600bbc

## 6. Revisión de seguridad

- **Quién:** Claude Code, lente de seguridad (modelo que respondió: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Sonnet 5.6, según el encargo; no lo comprobé en los commits.
- **Alcance:** solo `818f71b..b97d372`: `mainIsProtected` y `judgeMerge`, `env -S`, y los textos de `security.md`, `method-autonomous.md`, `README.md`, `design.md`, `review.md` y la spec. Probé el hook por JSON con un `gh` falso, desde `/private/tmp/claude-502/s/717096189887/scratchpad/sec6/t.mjs`. No consulté la API real de GitHub ni corrí la suite.
- **Resultado:** 4 hallazgos (0 altos, 1 medio, 3 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S21 · `standards/security.md:49`, `standards/method-autonomous.md:14`, `README.md:154`, `guard.mjs:704` Es falso que saltarse el hook «no llega a `main` protegida». La protección exigida obliga a pasar por un PR, no a que alguien lo revise, y no frena a quien usa el token del dueño: puede mergear un PR a `main` o quitar la protección. Escenario: `git rebase -x 'gh pr merge 9 --merge' HEAD~1`, o lo mismo con `gh api -X DELETE repos/o/r/branches/main/protection`. El hook no opina sobre ninguna de las dos, tampoco en modo autónomo (probado), y acepta la protección con `required_approving_review_count: 0` (probado). El efecto en GitHub es plausible: depende de que el token pueda mergear o administrar | Media | espera al dueño | Pendiente |
| S22 · `guard.mjs:694` No se mira `required_pull_request_reviews.bypass_pull_request_allowances`. Escenario: la cuenta del token está en esa lista (repositorios de organización); el hook da `main` por protegida (probado con esa respuesta) y un push directo que se salte el hook entra sin PR (plausible, no probado en GitHub) | Baja | espera al dueño | Pendiente |
| S23 · `standards/security.md:49` La reescritura borró límites ya declarados: un `.git/config` editado cambia el destino del push, y no se ve el nombre de la variable armado por expansión, `read` ni archivos de ajustes. `review.md:41` (S5) y `review.md:117` (S13) siguen diciendo que están en `security.md`. Escenario: quien lee el estándar no sabe que el push puede salir a otro repositorio, y dos decisiones citan una declaración que ya no existe | Baja | espera al dueño | Pendiente |
| S24 · `guard.mjs:585` No se reconoce `--split-string` abreviado. Escenario: `env --split='git push origin main'` pasa sin pregunta y sin negarse en modo autónomo (hook probado). Que se ejecute es plausible solo con `env` de GNU (Linux), que acepta abreviaturas de opciones largas | Baja | espera al dueño | Pendiente |

**Sobre S21:** no repite S17, S18 ni S20. Esos límites se aceptaron con el argumento «`main` protegida es la barrera», y ese argumento no se sostiene con el token del dueño. Opciones para el dueño:
- Corregir los textos: la protección frena el push directo y el forzado, no un merge ni un cambio de la protección hecho con su token.
- Además, dar al agente un token o una cuenta sin administración y exigir al menos una aprobación. Exigirla con la misma cuenta no sirve al dueño, porque GitHub no deja aprobar un PR propio. Un token sin permiso de merge tampoco podría mergear a `integracion`.

**Respuesta a lo preguntado:** la comprobación garantiza PR obligatorio, administradores incluidos y sin push forzado en la protección clásica, salvo los exentos de S22. No garantiza que `main` reciba solo commits revisados.

- **Descartados:**
  - Plazos: 5 s + 3 s caben en los 10 s de `hooks.json`; si una consulta vence, se niega.
  - Respuesta ilegible de `gh`: el hook termina con error y `onFailure: block` bloquea (leído, no probado).
  - `allow_force_pushes` ausente se acepta; la API lo devuelve normalmente y no vi un caso real de riesgo.
  - Restricciones de push (`restrictions`): no mirarlas no debilita lo exigido, porque solo limitan más.
  - Rulesets no leídos: ya declarado, y el error es hacia negar.
  - `env -S`, `-vS`, `-u X -S`, `sudo env -S`, `"-S"` y `env $(echo -S)`: preguntan, y en el modo se niegan (probado).
  - `env X=1 git commit -S` también pregunta: falso positivo sin riesgo.
  - `design.md:16` aún dice que el merge a `integracion` «no depende de protección de ramas», contrario a la decisión 0: incoherencia de texto, sin efecto de seguridad.

- **Aprobación:** «si», sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje a0d54d43-6268-4f3c-89c0-f71f99013a19: **verificada**, salida 0. Salida completa: «verificado (2026-12-27T12:32:02.856Z); lee el mensaje y confirma que aprueba: «si»». Se lee como aprobación. El script no muestra a qué respondía, así que no pude comprobar el alcance que anota `design.md`. No verifiqué las aprobaciones anteriores.
- **Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`.
