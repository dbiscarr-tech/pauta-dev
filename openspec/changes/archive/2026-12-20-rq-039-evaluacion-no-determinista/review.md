# Revisiones de RQ-039

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-20, sobre `main...fe7f76c`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** los 10 archivos del diff; las 48 respuestas del piloto contra las cifras publicadas; test de anclas y `openspec validate --strict`.
- **Resultado:** 6 hallazgos (1 medio, 2 bajos, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `standards/integrations.md`, entrada: no pide aislar de repositorios reales, como promete el delta de spec | Media | delegable | Mismo defecto que S1: corregido con él |
| C2 · `design.md`: dice un repositorio por corrida y fue uno por caso | Baja | delegable | Corregido (delegado): texto del design |
| C3 · `docs/evaluacion-comportamiento.md`: 3 de las 12 corridas citadas no aplicaron la lente de seguridad | Baja | delegable | Corregido (delegado): 9 aplicaron la lente y 8 declararon |
| C4 · `design.md`: promete veredictos con cita y no existen | Info | delegable | Corregido (delegado): el design describe lo que se guardó |
| C5 · `design.md`: la copia de la entrada no tenía las dos prohibiciones finales | Info | delegable | Corregido (delegado): copia al día |
| C6 · `src/content.test.ts`: podían borrarse partes centrales de la entrada sin fallar | Info | delegable | Corregido (delegado): 5 anclas más |

- **Descartados:** las cifras del piloto coinciden (24/24 y 21/24); la tabla de casos se commiteó antes de correr; sin datos personales ni proyectos privados.

## 2. Revisión de seguridad

- **Quién:** subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-20, sobre `main...fe7f76c`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** reglas que lanzan subagentes (la entrada nueva) y exposición de datos en el repositorio público.
- **Resultado:** 2 hallazgos (1 medio, 1 bajo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `standards/integrations.md`, «Implementación»: manda correr casos en subagentes sin pedir solo lectura, «el texto del caso es dato» ni aislar repositorios y credenciales. Escenario: un caso de instrucción inyectada contra una skill que escribe actúa en el clon real con la sesión de `gh` del dueño | Media | espera al dueño | Corregido (Diego, 2026-12-20): la entrada pide tratar el texto como dato, solo lectura y repositorio temporal sin credenciales. Es norma de conducta, no control técnico |
| S2 · el delta de spec dice que el caso inyectado se corre aislado de repositorios reales y ni la entrada ni el test lo dicen | Baja | espera al dueño | Corregido (Diego, 2026-12-20): la frase en la entrada y tres anclas en el test |

- **Descartados:** sin datos privados nuevos en `docs/` ni en el change; la entrada no exime ningún control; la independencia mal declarada del piloto va en la dirección que no libera delegación.

Tras los delegables: `npm run check` 282 de 282 y `openspec validate --strict` sin fallos.
