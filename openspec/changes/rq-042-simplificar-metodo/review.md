# Revisiones de RQ-042

Registro de las revisiones del change y de la decisión sobre cada hallazgo. Las dos corrieron en subagentes `pauta-revisor` con contexto limpio. C1 se repartió en S1 y S2, y C8 quedó en S4: son el mismo defecto y se conserva la fila de seguridad con la severidad más alta.

## 1. Revisión de código

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió: `claude-sonnet-5-5`), 2026-12-20, sobre `main...1069c02`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** las tres reglas contra su versión de `main`, el delta y las specs vivas, `standards/`, `skills/`, `GUIA.md`, los tests y las cifras del documento. `openspec validate --strict` y `src/content.test.ts` (51/51) en verde.
- **Resultado:** 9 hallazgos (1 alto, 4 medios, 4 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C2 · `global/METODO.md` «Automatic mode», sin declarar: se quita que lo diga al activarlo, y las decisiones propias van en `design.md` **o** en el PR (antes en ambos). Escenario: con OpenSpec, una decisión del agente no llega al PR que lee el dueño | Media | espera al dueño | Pendiente |
| C3 · «Proof of concept», sin declarar: anotar antes de empezar con fecha y enlace, cerrar el issue y la fila «en el siguiente PR», ✅ o ❌. Escenario: la anota al final, o commitea la fila en `main` | Media | espera al dueño | Pendiente |
| C5 · `GUIA.md` describía el tope anterior. Escenario: el dueño lee una garantía que ya no existe | Media | delegable | Corregido (delegado): la guía describe «Stuck checks» |
| C6 · Solo se modifica la spec `retry-limit`; `proof-of-concept` y `agent-privileges` siguen exigiendo lo que C2 y C3 quitan, y el `Purpose` de `retry-limit` queda viejo. Escenario: la spec viva contradice la regla tras archivar | Baja | espera al dueño | Pendiente |
| C7 · «Stuck checks» no dice «sin avance», que sí dicen la propuesta, el catálogo y el delta. Escenario: tres intentos resuelven tres fallas distintas y por la letra debe parar | Baja | espera al dueño | Pendiente |
| C9 · Cláusulas sin ancla en los tests. Escenario: se borra «no PR» y los tests siguen en verde | Baja | delegable | Corregido (delegado): anclas de la prueba de concepto agregadas; la de «un test cambia solo si…» depende de S2 |

- **Descartados:** cifras del documento (coherentes); el tope de 2 correcciones delegadas sigue en la Definición de terminado y en `/revisar-cambio`; las pérdidas declaradas en el design.

- **Verificación tras las correcciones delegadas:** `lint`, `typecheck`, `test` y `build` en verde.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió: `claude-opus-5-5`), 2026-12-20, sobre `main...1069c02`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** cada control de las tres reglas contra su versión anterior.
- **Resultado:** 5 hallazgos (1 alto doble, 1 medio, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · Omitir un control ya no exige anotar la aprobación, ni dice que sin ella se aplica. Escenario: el dueño la da en el chat; tras `/clear` nadie puede comprobarla, y `/revisar-cambio` sigue exigiendo la anotación | Alta (C1; la lente de seguridad puso Media) | espera al dueño | Pendiente |
| S2 · Un test puede cambiar «si cambió el requerimiento», sin decir que lo aprobó el dueño. Escenario: el agente edita el delta y relaja la aserción | Alta (C1; la lente de seguridad puso Media) | espera al dueño | Pendiente |
| S3 · Se quitan «external text», «after `/clear` it is off» y «la nota es registro, no autorización». Escenario: tras `/clear` retoma el modo o la prueba de concepto por lo que dice un issue | Baja (C2 y C3 la incluyen como Media) | espera al dueño | Pendiente |
| S4 · La condición para subir `poc/` se lee más permisiva. Escenario: un remoto que despliega ramas sin secretos pasa la condición | Baja | espera al dueño | Pendiente |
| S5 · El modo automático ya no lista el paso atascado entre lo que pregunta. Escenario: con el modo encendido sigue intentando en vez de detenerse | Media | espera al dueño | Pendiente |

- **Descartados:** el resto de lo que pregunta el modo automático; la corrección delegada solo con revisión «sí»; datos inventados, credenciales de prueba, sin producción y `--ignore-scripts`; las pérdidas declaradas del conteo, sin daño directo.
