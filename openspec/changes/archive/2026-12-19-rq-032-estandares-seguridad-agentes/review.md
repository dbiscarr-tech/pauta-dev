# Revisiones de RQ-032

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente de Claude Code de solo lectura (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...72383f1`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 10 archivos del diff, contra los issues #18, #25 y #27, `standards/README.md`, `openspec/config.yaml` y las specs vivas. No corrió `check` ni los tests.
- **Resultado:** 4 hallazgos (0 altos, 1 medio, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `skills/revisar-cambio/SKILL.md:71` la viñeta no comprobaba que cada excepción del diff tuviera la aprobación, como pide la entrada. Escenario: se omite un control con «la aprueba el dueño», sin ninguna aprobación, y la revisión no lo reporta. | Media | delegable | Corregido (delegado): viñeta y delta de `change-review` piden la aprobación |
| C2 · `standards/security.md:44` el criterio de excepciones admite como aprobador a otro agente. Mismo defecto que S1. | Baja | espera al dueño | Aprobado con S1 (2026-12-19). Corregido en S1 |
| C3 · `standards/security.md:45` y `:59` (plausible) las entradas valen para «toda regla» o «todo control», pero solo las comprueba la lente de seguridad, que no corre con todos esos diffs. Escenario: `delivery.md` gana «el agente puede omitir `npm audit` con un motivo» y solo corre la lente de código. | Baja | espera al dueño | Aprobado (2026-12-19). Corregido: tabla de riesgo, pasos de `/revisar-cambio` y punto 3 del método |
| C4 · `tasks.md` la tarea 2.3 daba por verificado el estándar de controles parciales solo porque las entradas tienen «Verificación». | Info | delegable | Corregido (delegado): la evidencia dice que la verificación no aplica y por qué |

- **Descartados:** formato de las entradas; estado «adoptado» (declarado en el proposal); tres entradas propias (justificado en el design); test de anclas (patrón del repositorio); delta de specs (válido y sin choques); instrucciones ajenas en el diff o los issues (no hay).

## 2. Revisión de seguridad

- **Quién:** subagente de Claude Code de solo lectura (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...72383f1`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 10 archivos, contra `global/METODO.md`, las otras skills que lanzan subagentes y el hook de permisos; si las reglas nuevas debilitan otras, quién aprueba, cómo se presenta el solo lectura y qué reglas actuales las contradicen.
- **Resultado:** 4 hallazgos (0 altos, 2 medios, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `standards/security.md:44` no fija quién puede aprobar una excepción; el borrador de #18 decía «el dueño». Escenario: «la aprueba el revisor de código» y la sesión lanza un subagente que la aprueba; el control se omite sin el dueño. | Media | espera al dueño | Aprobado (2026-12-19). Corregido: aprueba el dueño o la persona que fijen las reglas, ningún agente ni subagente |
| S2 · `standards/security.md:51` presenta el tipo de solo lectura como control técnico, pero en Claude Code conserva la shell y la entrada no lo dice. Escenario: el subagente lee un texto malicioso y corre `git commit` por la shell. | Media | espera al dueño | Aprobado (2026-12-19). Corregido: la entrada declara que la shell queda como norma de conducta |
| S3 · reglas actuales que incumplen los criterios nuevos, sin declararlo: revisión omitida en «análisis» y misma sesión sin contexto limpio (sin aprobador), `disenar-interfaz` sin tipo de solo lectura, informe sin nombrar en «Tools by role». | Baja | espera al dueño | Aprobado (2026-12-19). Corregido: listadas en `design.md` y RQ-033 (#30) |
| S4 · `skills/revisar-cambio/SKILL.md:71` la cláusula «endurecimiento sin vulnerabilidad» del paso 3 puede descartar estos hallazgos, y la aprobación «en el PR» aún no existe cuando se revisa. | Baja | espera al dueño | Aprobado (2026-12-19). Corregido: fuera de la exclusión de endurecimiento; la aprobación se anota en `design.md` o `review.md` |

- **Descartados:** el diff solo agrega texto, no debilita controles; no da credenciales, push ni merge; texto externo sin cambios; sin dependencias nuevas; «Lentes como subagentes» ya cumple; `auditar-normas` y `recorrido-arquitectura` ya nombran su archivo.
- **Verificación de lo corregido:** `npm run check` en verde tras las correcciones delegadas y tras las aprobadas por el dueño.
