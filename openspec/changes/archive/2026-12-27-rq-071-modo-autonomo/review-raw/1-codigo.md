Rango: b4d69004a66a65d0934636103618dc3adeaf55b5..d2b0fce079691d1aa6b38e25ac72676d6cd3e926

**Modelo que respondió:** `claude-sonnet-5-6` (lente de código).

**Alcance:** `guard.mjs` (modo autónomo: ask a deny, merge comprobado, push de `integracion`, PR final, bloqueo de la variable), sus tests y `content.test.ts`, `method-autonomous.md`, `method-session.md`, `METODO.md`, `global/CLAUDE.md`, `security.md`, `README.md` y los dos `ci.yml`. Se contrastó con la propuesta, el design, los deltas de spec, las tareas y `method-unattended.md`. Comprobé C3 pasando órdenes al hook. No ejecuté `npm run check`, porque el encargo no lo pedía. La lente de seguridad se lanza aparte.

**Resultado:** 4 hallazgos (0 altos, 2 medios, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `standards/method-autonomous.md:36` (con `skills/revisar-cambio/SKILL.md:60`, que no cambió): las ramas salen de `origin/integracion`, pero `/revisar-cambio` fija el rango en `git merge-base main HEAD` y solo el dueño puede dar otro, en un mensaje propio. El anexo no lo cambia. Escenario: cola de RQ-A y RQ-B; A se mergea a `integracion` y se revisa B: el rango incluye también A. Crece con cada requerimiento, B recibe hallazgos de A y la tabla de riesgo se aplica a la suma, sin nadie que dé otro rango. Por qué espera: hay que elegir cómo se fija el rango en este modo. | Media | espera al dueño | Pendiente |
| C2 · `agentes/claude-code/permisos/hooks/guard.mjs:629-630`: «al menos un check y todos exitosos» no comprueba que haya corrido el CI del proyecto. Escenario: un proyecto con Vercel cuyo CI todavía tiene `pull_request: branches: [main]` (la plantilla nueva no actualiza los proyectos existentes); el PR hacia `integracion` trae solo el status `SUCCESS` de Vercel y el hook deja mergear sin tests. `method-autonomous.md:36` promete «without checks nothing is merged», y el design (decisión 2 y Migration Plan) supone que el CI corre. Plausible, no reproducido: el mismo caso si el status rápido ya está en verde y el workflow aún no se registró cuando vuelve `gh pr checks --watch`. Por qué espera: hay que elegir qué check exigir o cómo declararlo. | Media | espera al dueño | Pendiente |
| C3 · `agentes/claude-code/permisos/hooks/guard.mjs:543`: cualquier palabra que empiece por `PAUTA_AUTONOMO=` se trata como activación, aunque no asigne nada. También ocurre sin el modo, contra el «Sin ella la política no cambia» del delta `agent-permissions`. Escenario, comprobado: sin la variable, `grep -rn PAUTA_AUTONOMO= standards` y `rg 'PAUTA_AUTONOMO=1' README.md` dan «ask»; en el modo dan «deny», así que el agente no puede buscar esa cadena en este repositorio. | Baja | delegable | Pendiente |
| C4 · `agentes/claude-code/permisos/hooks/guard.mjs:629`: un check con conclusión `SKIPPED` o `NEUTRAL` cuenta como no exitoso. Escenario: un workflow con un job condicional (`if:`) que se salta en los PR a `integracion`, con el resto en verde; el merge se niega siempre con «A check is missing, pending or not successful» y la cola no avanza. Es lo que dice la spec («todos exitosos») y falla hacia el lado seguro. Los dos `ci.yml` del diff no tienen jobs así. Por qué espera: hay que elegir si un check saltado vale. | Baja | espera al dueño | Pendiente |

**Descartados**
- `INTEGRATION_PR` acepta `gh pr create` sin `--head`, porque `--head integracion` es una opción más del grupo. Sin `--head`, la línea equivale a lo que `ROUTINE_GH` ya permite, así que no abre nada nuevo.
- Merge fuera de la carpeta del proyecto, encadenado, con `--admin` o sin SHA: cae en «ask» y pasa a «deny».
- `JSON.parse` sobre una salida inválida de `gh`: lanza y `onFailure: block` bloquea.
- El plazo de 7 s de `gh pr view` cabe en los 10 s del hook.
- `--match-head-commit` cubre un commit nuevo entre la comprobación y el merge. Un cambio de base en ese intervalo no es posible con `gh pr edit`, que no admite `--base` en la lista rutinaria.
- Control anterior comparado: sin la variable, `decide` llama a `judgeLine`, que tiene el mismo cuerpo que antes. La única diferencia de política es la comprobación de C3.
- La regla de `METODO.md` sobre quién mergea y «Do not ask for the rest» conservan las esperas anteriores, salvo la excepción pedida hacia `integracion`.
- El push de `origin/main` a `integracion` con ramas divergidas está contemplado en el anexo.

**Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`, `method-change-types.md`, `method-unattended.md`.

Archivos relevantes:
- `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs`
- `/Users/DiegoBiscar/Proyectos/pauta-dev/standards/method-autonomous.md`
- `/Users/DiegoBiscar/Proyectos/pauta-dev/skills/revisar-cambio/SKILL.md`
