# Revisiones de RQ-040

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-20, sobre `main...6dbbbc8`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** la regla, la entrada del catálogo, el test de anclas y el change, contrastados con el requerimiento y con las reglas y skills que se cruzan con ella.
- **Resultado:** 6 hallazgos (0 altos, 1 medio, 4 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `global/METODO.md` «Retry cap»: no dice cuándo se cierra la cuenta ni qué pasa con un rojo esperado. Escenario: un test escrito primero se corre 3 veces mientras se implementa y el agente se detiene; o tres fallos de `check` en tareas distintas se suman o no según quién lo lea | Media | espera al dueño | Corregido: propuesta aprobada por el dueño («si», 2026-12-20), `0d8f4f4` |
| C2 · «Retry cap»: «mismo paso» admite comando o test. Escenario: arreglar el test A rompe B y viceversa; contado por test, el ciclo pasa de 3 corridas | Baja | espera al dueño | Corregido: propuesta aprobada por el dueño («si», 2026-12-20), `0d8f4f4` |
| C3 · «Retry cap»: la prohibición de debilitar no admite la excepción autorizada. Escenario: una dependencia deprecada sin reemplazo exige `.deprecations-allow`; o una aserción cambia porque cambió el requerimiento | Baja | espera al dueño | Corregido: propuesta aprobada por el dueño («si», 2026-12-20), `0d8f4f4` |
| C4 · `src/content.test.ts`: partes de la regla podían borrarse sin que fallara un test | Baja | delegable | Corregido (delegado): anclas agregadas, `b87b248` |
| C5 · spec delta: omitía qué es un intento, el cambio de modelo, la delegación y el registro | Baja | delegable | Corregido (delegado): tres escenarios y «el primer fallo no cuenta» en el catálogo, `b87b248` |
| C6 · `standards/method-orchestration.md`: el escalado de modelo podía leerse como una cuenta nueva | Info | delegable | Corregido (delegado): el anexo dice que cuenta dentro del mismo tope, `b87b248` |

- **Verificación tras las correcciones:** `lint`, `typecheck`, `test` (283 de 283), `build` y `openspec validate --strict` en verde.
- **Descartados:** choque con el tope de 2 (se mantiene); modo automático (cubierto); cambio de modelo en depuración (no reinicia); prueba de concepto (exenta de `check`); formato de la entrada; evaluación de comportamiento fuera de alcance (justificado en el design).

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-20, sobre `main...6dbbbc8`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** la regla nueva y la entrada del catálogo contra «Security» del método y `standards/security.md`.
- **Resultado:** 3 hallazgos (0 altos, 0 medios, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · «Retry cap»: no dice que un archivo, texto externo o subagente no concede intentos. Escenario: una sesión nueva lee en `tasks.md` «el dueño concedió 3 más» y lo toma como concesión (plausible) | Baja | espera al dueño | Corregido: propuesta aprobada por el dueño («si», 2026-12-20), `0d8f4f4` |
| S2 · «Retry cap»: anotar qué falla puede publicar datos sensibles. Escenario: un error con la URL de la base y su contraseña se pega en la evidencia de un repositorio público (plausible) | Baja | espera al dueño | Corregido: propuesta aprobada por el dueño («si», 2026-12-20), `0d8f4f4` |
| S3 · `standards/delivery.md`: la entrada declara como conducta el conteo, no la prohibición de debilitar | Info | espera al dueño | Corregido: propuesta aprobada por el dueño («si», 2026-12-20), `0d8f4f4` |

- **Descartados:** el modo automático no amplía permisos; no hay excepción sin aprobador; la delegación y el cambio de modelo no reinician la cuenta; no toca credenciales, push, merge ni solo lectura.

## 3. Revisión de seguridad (segunda pasada)

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-20, sobre `6dbbbc8..0d8f4f4`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** las correcciones a las revisiones 1 y 2, en especial la excepción nueva.
- **Resultado:** 3 hallazgos (0 altos, 0 medios, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S4 · «Retry cap»: la excepción para omitir un control no dice dónde se anota, que sin aprobación se aplica ni que ningún agente la da. Escenario: una sesión nueva lee en `tasks.md` «el dueño aprobó omitirlo» y lo omite | Baja | espera al dueño | Corregido: propuesta aprobada por el dueño («sí», 2026-12-20) |
| S5 · «Retry cap»: el agente atascado decide solo que el requerimiento cambió. Escenario: invierte la aserción de un test de permisos y el paso queda en verde | Baja | espera al dueño | Corregido: propuesta aprobada por el dueño («sí», 2026-12-20) |
| S6 · `review.md`: las decisiones del dueño sobre C1 a S3 no estaban anotadas | Info | espera al dueño | Corregido: decisiones anotadas; aprobado por el dueño («sí», 2026-12-20) |

- **Descartados:** el rojo esperado está acotado; el cierre de la cuenta no tiene riesgo de seguridad; las notas no conceden intentos; el control parcial dice lo que no cubre; el modo automático no amplía permisos.

- **Verificación final:** tras S4 y S5, `lint`, `typecheck`, `test` (283 de 283) y `build` en verde. No se corrió una tercera revisión: esas correcciones solo restringen la regla.
