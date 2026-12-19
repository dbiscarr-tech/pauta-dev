# Revisiones de RQ-031

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...5e5edd6`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** el diff completo contra la spec, el design y `main`; si la síntesis o el traslado pierden reglas.
- **Resultado:** 7 hallazgos (0 altos, 1 medio, 3 bajos, 3 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · skills/auditar-normas/SKILL.md:31 la auditoría fecharía como nuevas las reglas movidas. Escenario: auditar un PR de infraestructura anterior → `git log -S` sobre el anexo da la fecha de hoy y no exige la regla | Media | delegable | Corregido (delegado): la skill busca también en el historial de `METODO.md` |
| C2 · openspec/specs/shareable-method/spec.md:21 la spec viva exigía todas las reglas en las reglas instaladas. Escenario: al archivar queda incumplida | Baja | delegable | Corregido (delegado): delta `shareable-method` |
| C3 · tasks.md 1.4, 1.5 y 3.4 con evidencia obsoleta. Escenario: quien retome lee un tamaño y un índice que no son, y no ve que el encargo no cumplió plazo ni aviso | Baja | delegable | Corregido (delegado) |
| C4 · docs/uso.md:67, docs/modulos.md, docs/metodologia.md:21 no mencionan los anexos. Escenario: se edita la tabla de tipos en el archivo equivocado | Baja | delegable | Corregido (delegado) |
| C5 · global/METODO.md «One level»: «un subagente devuelve la decisión» pasó a regir también a los revisores. Escenario: un revisor se detiene en vez de clasificar «espera al dueño» | Info | delegable | Corregido (delegado): acotado al implementador |
| C6 · global/METODO.md «Assignments»: «It does not shorten» sin antecedente | Info | delegable | Corregido (delegado) |
| C7 · src/content.test.ts: obligaciones que se podían borrar sin fallar un test | Info | delegable | Corregido (delegado): anclas nuevas |

Verificación de lo corregido: `npm run check` 276/276 y `openspec validate --all --strict` 18/18.

- **Descartados:** reglas movidas completas en los anexos; ⏸ y verificaciones del dueño cubiertas por las condiciones; las plantillas solo necesitan los nombres de los tipos; el instalador copia `standards/` entero; el paréntesis quitado de `CLAUDE.md` repetía el método (ver S1).

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...5e5edd6`.
- **Independiente:** sí (contexto limpio y otro modelo). El informe del revisor decía que los commits eran de Opus y la daba por parcial; `git log` muestra `Claude Sonnet 5.5` en los cinco.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** límites que se pierden, se debilitan o dejan de cargarse; anexo ausente, desactualizado o manipulado; perfiles e instalador.
- **Resultado:** 2 hallazgos bajos.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · global/CLAUDE.md:13 ya no dice que toda la seguridad espera al dueño; solo remite a `METODO.md`. Escenario: cambia o se edita el valor por defecto del método → nada fija la preferencia y el agente corrige hallazgos de seguridad sin decisión | Baja | espera al dueño | Corregido: se restauró el texto (aprobado por el dueño) |
| S2 · standards/method-change-types.md: «una tarea marcada `owner` no se marca sin el resultado del dueño» quedó solo en el anexo. Escenario (plausible): app web sin tipo, tarea `verifies: owner in DEV`, anexo ausente o sin leer → el agente la marca sola | Baja | espera al dueño | Corregido: la frase volvió a `METODO.md` (aprobado por el dueño) |

Verificación de lo corregido: `npm run check` en verde.

- **Descartados:** los límites de los encargos siguen en `METODO.md`; la omisión de revisión en «análisis» falla hacia lo estricto; sin anexo no hay modo orquestador; los dos perfiles instalan `standards/`; la carpeta compartida está tan expuesta como el archivo de reglas; no hay excepción sin quién la apruebe, ni credenciales, push a `main` o merge delegado.
