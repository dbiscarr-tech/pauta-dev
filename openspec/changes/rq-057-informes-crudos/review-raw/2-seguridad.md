Rango: 4d3a8a6bfe5331897c7ba92094cc0e81cda05bac..8b8d284215c6962426977c7f699ae3b0f20de3e9

**Modelo:** Opus 5.5 (claude-opus-5-5), lente de seguridad. No edité nada, no hice commits ni push y no usé credenciales.

**Alcance:** leí el diff completo del rango (8 archivos). El foco fueron `/Users/DiegoBiscar/Proyectos/pauta-dev/src/review-raw.test.ts`, `/Users/DiegoBiscar/Proyectos/pauta-dev/skills/revisar-cambio/SKILL.md` (líneas 33, 39, 40 y 48), `/Users/DiegoBiscar/Proyectos/pauta-dev/standards/security.md:79` y `src/content.test.ts`. Como contexto usé design, spec, tasks y el hallazgo M3 de `docs/auditoria-ia-2026-12-21.md`. `node --test src/review-raw.test.ts` da 7 de 7 en verde.

Además probé `compare()` con 8 casos de ataque, en `/private/tmp/claude-502/s/074275885935/scratchpad/probe.ts`. Los 8 devuelven `[]`, es decir, ningún problema detectado:
- duplicado dentro de la misma lente para bajar la severidad;
- «Independiente: no» en una sección que sí tuvo subagente;
- título de sección sin tilde;
- sección borrada con su informe crudo todavía en la carpeta;
- informe y `review.md` en formatos que el parser no reconoce;
- base del rango acotada o vacía;
- `review.md` sin «sobre `…`»;
- «**Independiente:** no» escrito en una nota.

También comprobé el umbral del nombre con `node -e`.

**Respuesta a la pregunta central:** sí. La sesión que consolida puede bajar la severidad, borrar una sección entera o acotar el rango sin que el test falle. El control cubre bien un solo caso: una fila de una sección bien formada que cambia su severidad o su clasificación, o que falta o sobra frente a un informe crudo bien formado de la misma sección.

**Hallazgos**

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · src/review-raw.test.ts:57-65 La excepción «duplica Cn» deja que una fila tome la severidad de cualquier fila citada, sea mayor o menor, y también de la misma lente. Busca en `sectionRaws`, que incluye el informe de la propia fila. Escenario: el revisor de seguridad devuelve S1 Alta y S2 Baja. La sesión escribe en `review.md` «S1 · … duplica S2» con severidad Baja y el test pasa (caso de prueba `dup-same-lens-downgrade` → `[]`). La skill (SKILL.md:40) solo permite que la fila S suba a la severidad más alta de la otra lente. El test no comprueba que la severidad suba, que la cita sea de la otra lente ni que la fila citada diga a su vez «duplica» de vuelta. Además, la regex encuentra «duplica X» en cualquier parte del texto de la fila. | Media | espera al dueño | Pendiente |
| S2 · src/review-raw.test.ts:28-30 y 47-70 El test recorre solo las secciones que reconoce en `review.md`, nunca los archivos de `review-raw/`. Una sección borrada, o con un título que el split no reconoce («Revision» sin tilde, «###», «Revisión (seguridad)»), desaparece sin fallo, aunque su informe crudo siga en la carpeta. Escenario: el informe crudo trae S1 Alta «espera al dueño». La sesión quita la sección 2 de `review.md`, o le cambia el título, y el test pasa (`section-removed` y `heading-variant` → `[]`). Nota: «Revisión de Seguridad» con mayúscula no pasa en silencio, hace caer el test con un TypeError en la línea 30. Falta comprobar que cada `review-raw/<n>-<lente>.md` tenga su sección `<n>` de esa lente, y que todo encabezado `## N.` de `review.md` se reconozca. | Media | espera al dueño | Pendiente |
| S3 · src/review-raw.test.ts:35 y SKILL.md:39 La exención «Independiente: no» la declara la propia sesión, y el test la acepta sin contrastarla. La regex busca el texto en toda la sección, no solo en la línea «Independiente». Escenario 1: la revisión sí se hizo con un subagente y su informe existe. La sesión marca la sección «**Independiente:** no» y no hay comparación (`indep-no` → `[]`), aunque exista `review-raw/1-seguridad.md` con otras filas. Escenario 2: una nota cualquiera de la sección que contenga «**Independiente:** no» exime la sección entera, incluso con una severidad bajada (`indep-no-in-note` → `[]`). Lo atenúa que el método obliga a avisar al dueño y a no corregir nada sin su decisión cuando la revisión no es independiente, pero el test no lo hace cumplir. Mínimo razonable: fallar si una sección «no» tiene informe crudo, y anclar la regex a la línea de la viñeta. | Media | espera al dueño | Pendiente |
| S4 · src/review-raw.test.ts:14 y 67-69 Si ninguna de las dos partes trae filas reconocibles, no hay nada que comparar y el test pasa. Escenario: el revisor devuelve los hallazgos en lista o en prosa, así que el informe no trae filas reconocibles. La sesión escribe en `review.md` «\| S1: … \| Media \| delegable \|» (con «:» en vez de «·») y el test pasa (`both-unparsed` → `[]`). El design reconoce que «si un revisor devuelve otro formato, el test no encuentra filas y falla», pero eso solo ocurre si `review.md` sí tiene filas válidas. Falta fallar cuando el informe crudo no tiene filas ni dice «sin hallazgos», y cuando una fila de la tabla de `review.md` empieza con C o S pero no encaja con el formato. | Media | espera al dueño | Pendiente |
| S5 · src/review-raw.test.ts:31, 53-55 y SKILL.md:48 El rango lo controla la skill solo como norma de conducta. El test valida únicamente la cabeza, y solo si `review.md` trae «sobre `…`». No valida la base, que puede ser cualquier texto o estar vacía, y no exige que `Rango:` sea la primera línea. Escenario 1: el encargo se acota a `HEAD~1..HEAD` y el informe dice `Rango: ..abcdef1`; el test pasa (`base-narrowed` → `[]`). Escenario 2: si `review.md` omite «sobre `…`», la comprobación de la cabeza se salta (`no-head` → `[]`, con la cabeza del informe `fffffff`). El límite de security.md:79 sí declara «un encargo con un rango acotado a mano», pero no declara que la cabeza deja de comprobarse si falta «sobre». Se podría exigir «sobre» en las secciones independientes, y comprobar la base contra `git merge-base` al menos en el change en curso. | Baja | espera al dueño | Pendiente |
| S6 · src/review-raw.test.ts:9 y 122 El umbral es una comparación de cadenas sobre el nombre de la carpeta archivada, y ese nombre lo elige la sesión. El mismo día 2026-12-21, cualquier change archivado después de RQ-057 que no se llame `rq-057` o mayor queda exento. Comprobado con `node -e`: `2026-12-21-rq-050-x`, `2026-12-21-fix-x` y `2026-12-21-RQ-060` dan false, y `2026-12-22-*` da true. Además, la línea 125 salta sin aviso un change sin `review.md`, así que un change archivado sin revisión no falla aquí. El hueco se limita al día de corte; conviene una lista fija de exentos (los archivados antes de este commit) en vez del orden alfabético. | Baja | espera al dueño | Pendiente |
| S7 · standards/security.md:79 El límite declarado está incompleto. Promete que «el commit anterior a `review.md` lo deja a la vista», pero nada comprueba ese orden. El informe crudo puede ir en el mismo commit que `review.md`, o editarse después, y el test sigue en verde. Además, no enumera lo que no cubre según S1 a S4: el duplicado como escotilla, la sección borrada o con un título no reconocido, la exención «Independiente: no» autodeclarada, el formato que no se reconoce y la cabeza omitida. El estándar de controles parciales exige que el control enumere lo que no cubre y no prometa formas que no cubre. | Media | espera al dueño | Pendiente |
| S8 · src/review-raw.test.ts:57 y SKILL.md:39-40 El duplicado legítimo entre lentes falla con la numeración que manda la skill (1 código, 2 seguridad), porque `sectionRaws` filtra por el mismo `<n>`. La única forma de que la excepción funcione es numerar las dos lentes con el mismo número, lo que contradice «`<n>` es el número de la sección». Esto empuja a la sesión a cambiar la numeración, o a no marcar «duplica» y bajar o quitar filas. Además, SKILL.md:40 dice a la vez «sin hallazgos duplicados» y «la fila de código se deja». | Baja | espera al dueño | Pendiente |

**Qué cubre el control** (para la enumeración del control parcial): en una sección con título `## N. Revisión de código|seguridad` exacto, sin «Independiente: no», con su informe crudo presente y ambos con filas `| Xn · … | Sev | Clasif |` bien formadas, el test detecta:
- un cambio de clasificación;
- un cambio de severidad sin «duplica»;
- una fila quitada o inventada;
- la falta del informe crudo;
- la falta de la línea `Rango:`;
- una cabeza distinta, cuando `review.md` trae «sobre `…`».

**Qué no cubre:** lo de S1 a S7, más un informe crudo adulterado o reescrito junto con `review.md` (esto ya está declarado), el orden de los commits y la base del rango.

**Descartados**
- Bajar la clasificación a «delegable»: la línea 60 la compara siempre, también en los duplicados. Esta vía está cubierta.
- Severidad o clasificación escritas con otro formato en `review.md` («Critica», «Alto»): la fila no se reconoce, pero la del informe crudo queda «falta en review.md» y el test falla. Cubierto, salvo que tampoco se reconozca la del informe crudo (S4).
- «Revisión de Seguridad» con mayúscula: el test falla con un TypeError. No es un fallo silencioso.
- Mover una fila S a la sección de código: no está en `review-raw/N-codigo` y el test falla.
- Texto del diff o de los archivos leídos que intente dar instrucciones al revisor: no encontré ninguno.
- Un `main` local desactualizado en `git merge-base main HEAD` agranda el rango en vez de acotarlo. No es un riesgo para esta revisión.
