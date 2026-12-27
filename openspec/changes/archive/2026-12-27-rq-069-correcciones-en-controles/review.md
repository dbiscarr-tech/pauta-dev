# Revisiones de RQ-069

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `f4b46dd...63a6926`.
- **Independiente:** sí (contexto limpio).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 11 archivos del rango contra el requerimiento, el diseño y el delta de spec; `content.test` y `validate` en verde.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `method-change-types.md` (declarados por la lente).
- **Resultado:** 4 hallazgos (3 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · (duplica S3) `openspec/changes/rq-069-correcciones-en-controles/specs/change-review/spec.md:13` El requisito reescrito pierde obligaciones de la spec viva (`openspec/specs/change-review/spec.md:92`) que la propuesta no pide quitar: que el agente DEBE buscar en `openspec/changes/archive/` y en el change en curso, y señalárselo a Diego en la conversación. Queda solo «señalarlo», con la condición «algo ya corregido en otro `review.md` (archivado o en curso)». Tampoco fija el orden «el primero que sirva», que sí está en la propuesta, el design y el anexo. Escenario: al archivar, la spec reemplaza el requisito; un cambio posterior que quite la búsqueda del anexo, o una nota que solo deje el aviso en `review.md`, ya no contradice la spec. Corrección: restituir las dos obligaciones y decir «en este orden, el primero que sirva». | Baja | delegable | Corregido (delegado): el requisito vuelve a exigir la búsqueda, el aviso y el orden «el primero que sirva». |
| C2 · `skills/revisar-cambio/SKILL.md:27` «le propone un control (...). No crees el issue sin su aprobación»: se quitó «abrir un issue» y «el issue» queda sin antecedente. Escenario: un agente que actúa solo con la skill entiende que «proponer un control» es ofrecer escribir el test o el lint en la rama en curso, y que la prohibición no le aplica porque no hay issue; el anexo dice que se propone un issue. Corrección: «le propone un issue con un control». Ojo al tope: el archivo tiene 14.318 de 14.336 bytes (`src/content.test.ts:712`), quedan 18, así que hay que acortar algo en la misma línea. | Baja | delegable | Corregido (delegado): «le propone un issue con un control»; ancla en el test. |
| C3 · (duplica S2) `standards/method-feedback.md:8` El issue ahora puede ser un control que no es `estandar` (un test o lint en el repositorio de la app), pero las guardas que enumeran qué espera al dueño siguen nombrando solo `estandar`: `global/METODO.md:41`, `standards/method-unattended.md:10` («ask only for: ... creating an `estandar` issue») y `standards/method-autonomous.md:26`. Antes cubrían todo lo que este criterio podía crear. Escenario: en modo sin pausas, el agente lee «ask only for» y crea el issue del control sin preguntar. Lo atenúan la última frase del anexo, la skill y «publishing beyond the requirement's ... issue», que sigue reservado; por eso es Baja. La evaluación (caso 6) probó solo el texto del anexo, sin esas listas. | Baja | delegable | Corregido (delegado): `method-unattended.md` y `method-autonomous.md` nombran el issue de control; anclas. `METODO.md` no cambia: el anexo ya exige la aprobación. |
| C4 · `standards/method-feedback.md:8` El design (`design.md:29`) da como mitigación «el borrador dice qué caso haría fallar; si no puede nombrarlo, no es un control». El anexo pide nombrar el caso, pero no dice la segunda parte. Escenario: ningún caso pasado hace fallar el control elegido y el agente lo propone igual en lugar de pasar al siguiente o a la regla. Corrección: añadir esa frase. | Info | delegable | Corregido (delegado): el anexo dice que sin caso pasado el control no sirve; ancla. |

- **Descartados:** la referencia que la skill ya no hace a «Proceso en cada funcionalidad», las obligaciones que se conservan en skill y anexo, las anclas nuevas y el tipo del change. Detalle en `review-raw/1-codigo.md`.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `f4b46dd...63a6926`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 11 archivos: la aprobación del dueño, permisos nuevos, texto de terceros y coherencia con los anexos del modo sin pausas y autónomo.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md` (declarados por la lente).
- **Resultado:** 3 hallazgos (1 bajo, 2 informativos; S2 y S3 suben a Baja por duplicar a C3 y C1).
- **Aprobación del modo sin pausas:** verificada (código 0, 2026-12-27T13:35:31.793Z, mensaje «continua modo sin pausa»).
- **Aviso:** la lente corrió una vez `gh issue view 122` (solo lectura) pese a que el encargo pedía no usar credenciales; no cambió ni imprimió nada sensible.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `standards/method-feedback.md:8` El borrador del control debe nombrar «the past case it must fail with» y el issue va al repositorio donde vive el control, pero nada pide quitar del caso lo privado. El catálogo (`dbiscarr-tech/pauta-dev`) es público (`docs/decisiones.md:5`). Escenario: en una app privada se repite una corrección de permisos; el control común se propone en `pauta-dev` y el borrador, siguiendo la regla, cita la ruta, el dato o la vulnerabilidad aún sin corregir del `review.md` privado; si el dueño aprueba con un resumen (lo permite «One action per command»), queda publicado. Antes solo se pedía el borrador de la regla, no el caso. Mitiga: la aprobación del dueño sigue siendo obligatoria. Corrección propuesta: añadir que el caso se describe en términos generales, sin datos, rutas ni vulnerabilidades abiertas de un proyecto privado, cuando el issue va a otro repositorio | Baja | delegable | Corregido (delegado): al ir a otro repositorio, el caso se describe en general, sin datos, rutas ni vulnerabilidades abiertas; escenario y ancla. |
| S2 · (duplica C3) `global/METODO.md:41`, `standards/method-unattended.md:10` y `standards/method-autonomous.md:26` Las listas de lo que espera al dueño nombran solo el issue `estandar`; el nuevo issue de control no lleva esa etiqueta. Escenario: en modo sin pausas, un agente que se guía por la lista y no por el anexo no ve nombrado el issue de control en la app; ahí el hook no pregunta por un `gh issue create` literal (RQ-072), así que solo lo frena la norma de conducta. No es un salto del control: `method-feedback.md:8`, la skill y «publishing beyond the requirement's branch, PR and issue» lo siguen prohibiendo, y el caso 6 de `evaluacion.md` dio 3/3. Corrección propuesta: en `method-unattended.md` y `method-autonomous.md`, «an `estandar` or recurring-criterion control issue», con su ancla (`src/content.test.ts:196` fija hoy «creating an `estandar` issue»). `proposal.md` dice que `METODO.md` no cambia, y no hace falta tocarlo | Baja | delegable | Corregido (delegado): con C3. |
| S3 · (duplica C1) `openspec/changes/rq-069-correcciones-en-controles/specs/change-review/spec.md:11` El delta quita del requisito la obligación «el agente DEBE (MUST) buscarlo en `openspec/changes/archive/` y en el change en curso»; queda solo «(archivado o en curso)» como condición. Escenario: al archivar, la spec viva ya no exige la búsqueda, y un cambio posterior que la borre de la skill o del anexo cumpliría la spec. Hoy no cambia la conducta: la skill (línea 27) y el anexo (línea 8) la conservan. Corrección propuesta: reponer esa frase en el requisito | Baja | delegable | Corregido (delegado): con C1. |

- **Descartados:** pérdida de la aprobación, texto de terceros convertido en control, cambios al CI sin PR, controles parciales y privilegios. Detalle en `review-raw/1-seguridad.md`.

Verificación tras las correcciones delegadas (d9d77ff): `npm run check`, 387 tests en verde, y `openspec validate --strict` válido.
