# Revisiones de RQ-046

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-20, sobre `main...ada3c26`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** `global/METODO.md`, `standards/security.md`, `src/content.test.ts`, el delta de spec, `tasks.md` y la fila RQ-046; contraste con `WORK_PUSH` y el manejo de `gh` en `guard.mjs` y con la spec `agent-permissions`.
- **Resultado:** 5 hallazgos (0 altos, 0 medios, 3 bajos, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `tasks.md` 3.1. La evidencia dice que «sesión corta sin aviso» y «el agente no limpia solo» tienen ancla en el test; la primera no la tiene. Escenario: quien lea la evidencia cree cubierto un escenario que el test no comprueba. | Baja | delegable | Corregido (delegado): la evidencia nombra las anclas reales y dice que «sesión corta» es el umbral de la misma frase (`bf241ed`) |
| C2 · `src/content.test.ts`. La ancla «norma de conducta» ya existía en otra entrada de `security.md` y «línea literal» salía solo de `security.md`. Escenario: se quita «as a literal line on its own» de `METODO.md` y el test sigue en verde. | Baja | delegable | Corregido (delegado): anclas «as a literal line on its own» y «keeps asking» en `METODO.md`, y «ningún control la impone» y «una acción por confirmación» en `security.md` (`bf241ed`) |
| C3 · `docs/REQUIREMENTS.md:52`. La fila decía que el alcance incluía `WORK_PUSH` y ~150 k, y que los `gh` quedaban fuera. Escenario: un lector entiende un alcance distinto del aprobado. | Baja | delegable | Corregido (delegado): la fila dice regla de conducta, hook sin cambios, ~100 llamadas (`bf241ed`) |
| C4 · `global/METODO.md:44`. «hidden in a script or heredoc» puede leerse como prohibir el heredoc del mensaje de commit. Escenario: el agente aplica la regla al pie de la letra y deja el commit sin cuerpo multilínea. | Info | delegable | Corregido (delegado): «a heredoc that holds them (a commit message may use a heredoc)» (`bf241ed`) |
| C5 · `standards/security.md` (entrada nueva). Sugiere que separar el `gh` reduce las confirmaciones, pero el hook pregunta por todo `gh` que escribe, solo o encadenado. Escenario: el dueño espera menos confirmaciones de `gh` y no las tendrá. | Info | delegable | Corregido (delegado): la entrada aclara que separarlo deja una acción por confirmación, no menos (`bf241ed`) |

- **Verificación tras las correcciones:** `npm run check` en verde (285 de 285).
- **Descartados:** contradicción con «Push de ramas de trabajo» (la regla coincide con `WORK_PUSH`); debilitamiento de controles (el hook y el instalador no cambian); conflicto con autocompact y modo automático; formato de la entrada; duplicación con reglas existentes; cifras de la medición, consistentes entre `design.md` y la fila.

## 2. Revisión de seguridad

- **Quién:** subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-20, sobre `main...ada3c26`.
- **Independiente:** sí (contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** diff de `METODO.md`, `security.md` y el test; artefactos del change; `guard.mjs` (`decide`, `WORK_PUSH`, `judgeGit`, `judgeGh`); secciones de agentes, excepciones, solo lectura y controles parciales de `security.md`.
- **Resultado:** 1 hallazgo (0 altos, 0 medios, 1 bajo, 0 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `global/METODO.md:44` y `standards/security.md:52`. `--body-file` hace que el dueño confirme lo que se publica sin ver el texto. Escenario: el agente lee un texto externo con una inyección, o arrastra datos sensibles del contexto, los escribe en un archivo y ejecuta `gh issue create --body-file <archivo>`; el hook pregunta bien, pero la confirmación solo muestra la ruta, y antes (cuerpo en línea) mostraba el texto. Plausible, sin transcripción. Propuesta del revisor: exigir mostrar el cuerpo o un resumen en la conversación antes del `gh`, o declarar la pérdida de visibilidad como lo que la regla no cubre. | Baja | espera al dueño | Corregido: opción 1 elegida por el dueño (2026-12-20, «s1 1»): la viñeta, la entrada del catálogo, la spec («Cuerpo visible antes de publicar») y el test exigen mostrar el cuerpo o un resumen antes del `gh` que publica |

- **Descartados:** incentivo a esconder acciones del hook (la viñeta lo prohíbe y dice que no evita la confirmación); debilitamiento de «Security» o de `agent-permissions` (solo se agrega una viñeta, una frase y una entrada); aviso de sesión larga (lo dispara un conteo propio, el agente nunca ejecuta `/clear` ni `/compact`); «el hook reconoce el push solo como línea literal sola» es verdadera contra `WORK_PUSH`; sin excepciones nuevas, control parcial ni subagentes; sin dependencias nuevas.
