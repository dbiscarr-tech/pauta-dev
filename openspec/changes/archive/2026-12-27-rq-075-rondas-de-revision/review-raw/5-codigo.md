Rango: 05ba81f81c754af102463b06ad2396d58f9eea0a..14b503a1bfd19efc14160ef36f5de03dc6171163

**Modelo:** `claude-sonnet-5-6` (lente de código, tercera ronda). Modo sin pausas: activado por el dueño (solo para clasificar).

**Alcance:** el rango completo, con el foco en `9fa7b16..14b503a` (spec delta, proposal, design, `plantilla-review.md`, `SKILL.md`, `src/content.test.ts`, `standards/security.md`, `review.md`). `HEAD` es `14b503a` y el árbol está limpio.

**Resultado:** 1 hallazgo (1 bajo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C10 · openspec/changes/rq-075-rondas-de-revision/specs/change-review/spec.md:62 (repite C9) Al recoger la condición de scripts y tests, «sin leerlos» quedó aplicado también a las dependencias: «ni uno que cambie dependencias, scripts o configuración de tests sin leerlos». `plantilla-review.md:35` prohíbe sin condición ejecutar un diff que cambia dependencias o scripts de instalación, y solo condiciona a la lectura los scripts de `package.json` y la configuración de tests. La versión anterior del delta también lo prohibía sin condición. Escenario: se archiva el change; la spec viva permite ejecutar un diff que agrega una dependencia o un `postinstall` si el revisor los leyó, y quien alinee la skill con la spec debilita el control. La skill instalada con este cambio sigue siendo correcta. Corrección: separar las dos frases como en la plantilla. | Baja | delegable | Pendiente |

**Hallazgos anteriores, comprobados como afirmaciones**
- **S7:** corregido. La plantilla y la spec dicen que la ronda recibe el rango completo, «autónomo y rondas» volvió a «autónomo» en `SKILL.md`, y no queda texto instalado que acote una ronda. Coincide con la spec viva «Rango de la revisión fijado por la skill».
- **C7 y S8:** corregidos. El bloque MODIFIED conserva el texto y los cuatro escenarios del requisito vivo y agrega la excepción y su escenario. El cuerpo del requisito nuevo nombra el informe crudo, y `standards/security.md` lo declara.
- **C8:** corregido. Las tres anclas están en `src/content.test.ts`.
- **C9:** corregido en la proposal (rango completo, «puede comprobarlo»). En la spec, la corrección introdujo C10.
- **S9:** las filas llevan «duplica», y el conteo de la sección 2 (1 alto, 4 medios, 1 bajo) cuadra.

**Hecho del que depende:** ninguna regla instalada permite que una ronda nueva deje commits sin revisar. Comprobado leyendo `SKILL.md` y `plantilla-review.md` y buscando con `grep` «acota», «las correcciones» y «desde la ronda». `npm run check` dio 391 tests y 0 fallos, con build. `openspec validate rq-075-rondas-de-revision --strict` es válido. Que los revisores apliquen el texto nuevo de «Qué mira» queda sin probar, porque no lo ejecuté con casos.

**Previos:** ninguno.

**Descartados**
- El título «Rondas de revisión acotadas» en `docs/REQUIREMENTS.md:81`: las rondas se acotan ahora por la regla de parada, y el texto de la fila no promete acotar el alcance.
- Las menciones a acotar en `design.md` (tabla de lo archivado y comparación) y en el «Why» de la proposal: son historia, y `design.md:74` lo dice.
- La nota de S1 en `review.md` («el rango de la ronda lo calcula la lente»): la sustituye la decisión de S7 en una sección posterior, y las secciones anteriores no se reescriben.
- Las secciones 3 y 4 de `review.md` no traen «Hecho del que depende» ni «Previos»: la revisión corre con la skill instalada, que aún no los pide.
- `tasks.md`: la 3.3 sigue sin marcar, como corresponde.

El diff toca reglas y skills, así que la tabla de riesgo pide también la lente de seguridad en esta ronda. Desde esta lente no puedo ver si se lanzó.

**Anexos leídos (instalados, en `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`):** `SKILL.md`, `criterios-codigo.md`, `plantilla-review.md`.
