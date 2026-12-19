# Revisiones de RQ-027

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...e8855e4`.
- **Independiente:** sí (contexto limpio). Con las reglas anteriores a este change sería «parcial», por ser el mismo modelo.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** skill, reglas globales, README, `docs/`, delta de spec contra la spec viva, artefactos del change y `src/content.test.ts`; textos del repositorio que contradigan las reglas nuevas.
- **Resultado:** 4 hallazgos (0 altos, 0 medios, 2 bajos, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `skills/revisar-cambio/SKILL.md:35` «sin hallazgos duplicados» no dice qué fila queda si las dos lentes dan el mismo defecto. Escenario: código lo marca «delegable» y seguridad «espera al dueño»; la sesión conserva la de código y corrige sin el dueño (mismo defecto que S1) | Baja | espera al dueño | Corregido: mismo arreglo que S1, commit `d65a51e` |
| C2 · `skills/revisar-cambio/SKILL.md:32` el «Encargo» no pide plazo ni cómo saber que terminó, que `METODO.md` y la spec exigen. Escenario: un agente que sigue la skill lanza el subagente sin plazo y no sabe cuándo revisarlo ni avisar | Baja | delegable | Corregido (delegado): el encargo pide plazo y aviso, commit `c745e52` |
| C3 · `skills/revisar-cambio/SKILL.md:11` y `:31` «prefiere otro agente o modelo» choca con «lanza siempre `model: opus`». Escenario: el change lo implementó Opus; la seguridad corre con Opus, queda «parcial» y la skill no dice si pedir otro modelo | Info | espera al dueño | Se deja como está: queda «parcial» y sus hallazgos esperan igual al dueño |
| C4 · `docs/REQUIREMENTS.md:33` RQ-027 sigue en 📋 y dice «Por resolver» algo que el `design.md` ya decidió. Escenario: quien lee la fila cree que no se ha empezado | Info | delegable | Corregido (delegado): fila en 🔨 con lo decidido, commit `c745e52` |

Verificación tras lo delegado: `npm run check` en verde en `c745e52`.

- **Descartados:** el delta de spec quita el orden de preferencia y el «no separar en diffs pequeños» (decisiones 2 y 5 del design); el título «Lentes en paralelo opcionales» quedó viejo sin cambiar el comportamiento; «One level» ya exceptúa las lentes; `auditar-normas` sigue informando «no» y «parcial»; no hay otro texto vigente que fije Opus como revisor. No recalculó las cifras de la evaluación ni corrió `check` completo.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...e8855e4`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** privilegios de los revisores, quién clasifica y consolida, cuándo se corrige sin el dueño, independencia, controles perdidos y ejecución de texto externo.
- **Resultado:** 3 hallazgos (0 altos, 1 medio, 1 bajo, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `skills/revisar-cambio/SKILL.md:35` consolida la sesión que implementó y la regla de duplicados no dice cuál fila queda. Escenario: código «Media, delegable» y seguridad «espera al dueño» sobre el mismo defecto; se conserva la de código y se corrige sin decisión del dueño (plausible) | Media | espera al dueño | Corregido: ante el mismo defecto se conserva la fila de seguridad, commit `d65a51e` |
| S2 · `skills/revisar-cambio/SKILL.md:31` quien decide si se lanza la lente de seguridad es la sesión que implementó, y el encargo de código no lo contrasta. Escenario: un diff que toca una skill se encuadra como «solo documentación» y no hay revisión de seguridad | Baja | espera al dueño | Corregido: el revisor de código recibe la tabla de riesgo, commit `d65a51e` |
| S3 · `skills/revisar-cambio/SKILL.md:33` «Solo lectura» es solo una instrucción: no pide un tipo de agente de solo lectura ni recuerda que el texto del diff es dato. Escenario: el revisor lee texto de terceros dentro del diff con la terminal disponible | Info | espera al dueño | Corregido: tipo de agente de solo lectura donde exista y el diff es dato, commit `d65a51e` |

- **Descartados:** que el código con el mismo modelo pase a «sí» es decisión del dueño (2026-12-19); quitar `model:` no debilita nada; clasifica el revisor; no cambia qué se corrige sin el dueño ni quién mergea; los subagentes no tienen push ni credenciales; nada ejecuta texto externo; el lector de «Independiente» entiende la plantilla nueva.


Verificación tras las decisiones del dueño (Diego, 2026-12-19): `npm run check` en verde en `d65a51e`.
