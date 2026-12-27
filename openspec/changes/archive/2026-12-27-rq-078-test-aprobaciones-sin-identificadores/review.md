# Revisiones de RQ-078

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `6781cec0daa3a06eccb43ea1c7e660c1644573a0...cfd56534760adc6070b1ae0c3aae14d38f0b669f`.
- **Independiente:** sí (contexto limpio).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` del rango.
- **Alcance:** el test, `standards/security.md`, la fila RQ-078 y los artefactos del change; detección contra spec y propuesta, falsos positivos y negativos, casos históricos.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`, `method-unattended.md`, `method-change-types.md` (declarado por la lente).
- **Resultado:** 3 hallazgos (1 medio, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · duplica S2 · src/approval-records.test.ts:33 la lista `aprob\|decidi\|activad` no ve «aprueba», «apruebo», «ratifica», «autorizó» ni «Decisión», y los límites declarados en standards/security.md:72 no dicen que dependa de esas palabras. Escenario: «El dueño aprueba la propuesta («si», 2026-12-27).» sin registro → `incomplete` devuelve `[]`, igual con «El dueño autorizó omitir el control («si», 2026-12-27).», aunque la spec exige que falle una mención en prosa de una aprobación con cita y fecha. El proposal aprobado enumera «aprob…, decidi…, activad…», así que ampliar la lista o declarar el límite es una elección | Media | espera al dueño | Corregido: lista ampliada con aprueb, autoriz y ratific (dueño, ver abajo) |
| C2 · src/approval-records.test.ts:18-19 `RECORD_LINE` admite la etiqueta en negrita, pero `RECORD` exige `Aprobación: «` contiguo, y un registro completo en negrita se reporta como incompleto. Escenario: `**Aprobación:** «si», 2026-12-27, sesión <uuid>, mensaje <uuid>` (con o sin viñeta) → `[1]`, y `npm run check` falla con un mensaje que pide anotar lo que ya está anotado. Ningún test cubre el registro completo en negrita | Baja | delegable | Corregido (delegado): `da2c83c`, la etiqueta admite formato y tiene test |
| C3 · duplica S1 · src/approval-records.test.ts:19 una línea `Aprobación` incompleta no se reconoce si va como `**Aprobación**:` (los dos puntos fuera de la negrita), en lista numerada o en cita `>`. Escenario: `**Aprobación**: «si», 2026-12-27`, `1. Aprobación: «si», 2026-12-27` o `> Aprobación: «si», 2026-12-27` → `[]`. La spec dice que una línea `Aprobación:` incompleta debe fallar, y estas formas no están entre los límites declarados | Baja | delegable | Corregido (delegado): con S1, `da2c83c` |

- **Hecho del que depende:** la detección falla con las tres anotaciones incompletas reales y pasa en el repositorio; comprobado con `node --test src/approval-records.test.ts` (5 en verde) y `node -e` sobre los archivos de 46115e6, b467784 y 0e9a240 (líneas 32, 44 y 46).
- **Previos:** ninguno.
- **Descartados:** sin otros llamadores; el texto anterior del estándar se conserva; la exención por número copia la de `review-raw.test.ts`; que baste una de varias citas y la exención «sin verificar» son lo aprobado.

## 2. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `6781cec0daa3a06eccb43ea1c7e660c1644573a0...cfd56534760adc6070b1ae0c3aae14d38f0b669f`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` del rango.
- **Alcance:** los 8 archivos: si algún control se debilita, límites declarados y con test, aprobaciones anotadas, si el test ejecuta o expone algo.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`, `method-unattended.md`, `verificar-aprobacion.mjs` (declarado por la lente).
- **Aprobaciones del dueño** (script instalado, ejecutado por la lente): modo sin pausas, `--modo-sin-pausas`, código 0, «verificado (2026-12-27T20:13:19.412Z)», mensaje completo «continua modo sin pausa». Propuesta, código 0, «verificado (2026-12-27T20:15:18.922Z)», mensaje completo «apruebp», leído como «apruebo» con una errata.
  - Aprobación: «continua modo sin pausa», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 542d1f6b-2f30-48fe-9f12-ccf85723cf1c
  - Aprobación: «apruebp», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 20d8dc75-e592-4db8-8a19-259a01cccda5
- **Resultado:** 3 hallazgos (3 bajos según la lente; S2 sube a Media por duplicar C1).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · duplica C3 · src/approval-records.test.ts:19 `RECORD_LINE` solo reconoce la línea si tras `Aprobación:` viene «, y no admite lista numerada, cita `>` ni comilla invertida; la spec (specs/agent-privileges/spec.md:6) y proposal.md:21 prometen que toda línea `Aprobación:` incompleta falla. Escenario: un `design.md` con `Aprobación: "si", 2026-12-27`, `Aprobación: si, 2026-12-27` o `1. Aprobación: «si», 2026-12-27` da `[]` y `npm run check` queda en verde sin sesión ni mensaje. | Baja | delegable | Corregido (delegado): `da2c83c`, se reconoce `Aprobación:` sin exigir « y con prefijos de Markdown |
| S2 · duplica C1 · standards/security.md:72 la lista de lo que no cubre el control parcial omite huecos comprobados. Escenario: dan `[]` (a) «El dueño autorizó omitir el control («dale», 2026-12-27)», igual con aceptó, confirmó o ratifica, porque solo se miran aprob, decidi y activad; (b) «Omitido el control sin verificar CI, aprobado por el dueño («dale», 2026-12-27)», porque «sin verificar» exime la línea en cualquier parte y con cualquier sentido; (c) una línea que aprueba «si» y «omite el escaner» con registro solo de «si»; (d) dos registros en una línea con el segundo incompleto. Quien lea la entrada creerá cubiertas esas formas; el estándar «Controles de seguridad parciales» exige enumerarlas. | Media | delegable | Corregido (delegado): `da2c83c`, límites completos en la entrada; ampliar las palabras es C1 |
| S3 · src/approval-records.test.ts:12 la selección de archivados («archivado después de RQ-075») no tiene test y hoy no se ejercita: con el repositorio actual ningún archivado pasa el filtro. Escenario: si se invierte el `>` o se cambia el umbral, los 5 tests siguen en verde y los changes archivados dejan de mirarse; además, un archivado sin número propio cuyo nombre cite uno anterior (`2027-01-01-corrige-rq-050-x`) queda exento, límite que la entrada no declara. El estándar pide un test por cada forma que el control dice cubrir. | Baja | delegable | Corregido (delegado): `da2c83c`, test de `isChecked` y límite declarado |

- **Hecho del que depende:** `incomplete()` señala las anotaciones reales anteriores a la corrección; comprobado con `node -e` sobre 46115e6, b467784 y 0e9a240 (32, 44 y 46) y `node --test` (5 en verde).
- **Previos:** ninguno.
- **Descartados:** la «Verificación» del estándar solo añade; límites declarados en la propuesta aprobada; los UUID no dan acceso; el test solo lee; sin dependencias, workflows ni permisos en el diff.

Verificación de las correcciones delegadas: `npm run check`, salida 0, 398 tests; los archivos de 46115e6, b467784 y 0e9a240 siguen fallando en las líneas 32, 44 y 46. 

Decisión del dueño sobre C1:

Aprobación: «si amplia la lista», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 57a3494d-08ee-480c-b6a1-ce360e5925ae

## 3. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `6781cec0daa3a06eccb43ea1c7e660c1644573a0...51b8d305446bc1dc7c31800ec8918ab272fb1e81`.
- **Independiente:** sí (contexto limpio).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` del rango.
- **Alcance:** rango completo, con foco en `da2c83c`, `51b8d30` y C1 a S3; comprobó que quedaron corregidos.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` (declarado por la lente).
- **Resultado:** 1 hallazgo (bajo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C4 · duplica S4 · src/approval-records.test.ts:22 `RECORD_LINE` admite viñeta, número y cita como prefijo, pero no una casilla de tarea, y una línea `Aprobación:` incompleta con casilla no se reporta. Escenario: `- [x] Aprobación: «si», 2026-12-27` → `incomplete` devuelve `[]` (sin la palabra «dueño», la regla de mención tampoco la ve), aunque la spec dice que una línea `Aprobación:` incompleta debe fallar y la entrada no declara esta forma como límite. Es poco probable en `design.md` o `review.md`. Mismo mecanismo que C3 y S1, que eran Bajos | Baja | delegable | Corregido (delegado): `73e9cca`, con los dos casos en el test |

- **Hecho del que depende:** las tres anotaciones reales siguen fallando (líneas 32, 44 y 46) y `node --test` pasa (8 en verde).
- **Previos:** ninguno.
- **Descartados:** «Decisión», «aceptó» y «confirmó» no se ven: límites de la lista decidida y declarada.

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `6781cec0daa3a06eccb43ea1c7e660c1644573a0...51b8d305446bc1dc7c31800ec8918ab272fb1e81`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` del rango.
- **Alcance:** rango completo, con foco en las correcciones, límites declarados y aprobaciones.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md` (declarado por la lente).
- **Aprobaciones del dueño** (script instalado, ejecutado por la lente): las tres con código 0 y mensaje completo; «apruebp» leído como «apruebo» con una errata; la de C1 es anterior al commit que la aplica.
  - Aprobación: «continua modo sin pausa», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 542d1f6b-2f30-48fe-9f12-ccf85723cf1c
  - Aprobación: «apruebp», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 20d8dc75-e592-4db8-8a19-259a01cccda5
  - Aprobación: «si amplia la lista», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 57a3494d-08ee-480c-b6a1-ce360e5925ae
- **Resultado:** 1 hallazgo (bajo). Ninguno Medio o superior repite uno corregido.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S4 · duplica C4 · resto de S1 · src/approval-records.test.ts:21 `RECORD_LINE` admite viñeta, lista numerada y cita, pero no un encabezado ni una casilla, aunque la nota de S1 dice «con prefijos de Markdown» y la spec pide que falle una línea `Aprobación:` incompleta. Escenario: `## Aprobación: «si», 2026-12-27` y `- [x] Aprobación: «si», 2026-12-27` dan `[]`, y `npm run check` no avisa de que faltan sesión y mensaje; con la palabra «dueño» en la línea sí se detectan. | Baja | delegable | Corregido (delegado): `73e9cca`, con los dos casos en el test |

- **Hecho del que depende:** `incomplete()` sigue señalando las tres anotaciones reales (32, 44 y 46); `node --test` 8 en verde.
- **Previos:** ninguno.
- **Descartados:** la «Verificación» del estándar solo añade; NFD es artificial; un UUID en mayúsculas falla hacia el lado seguro; sin dependencias, workflows ni permisos en el diff.

Verificación: `npm run check` tras C1 (`51b8d30`) y tras `73e9cca`, salida 0, 399 tests; las tres anotaciones reales siguen fallando (32, 44 y 46).

## 5. Revisión de código

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `6781cec0daa3a06eccb43ea1c7e660c1644573a0...018593508050b2a72a2ff94148c3bb35da2904bf`.
- **Independiente:** sí (contexto limpio).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` del rango.
- **Alcance:** rango completo, con foco en `73e9cca` y en C4 y S4.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` (declarado por la lente).
- **Resultado:** sin hallazgos: C4 y S4 quedan corregidos y con test.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|

- **Hecho del que depende:** las tres anotaciones reales siguen fallando (líneas 32, 44 y 46) y `node --test` pasa (8 en verde).
- **Previos:** ninguno.
- **Descartados:** prefijos con texto antes de la etiqueta no son líneas `Aprobación:`; `#Aprobación:` falla hacia el lado estricto.

## 6. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27, sobre `6781cec0daa3a06eccb43ea1c7e660c1644573a0...018593508050b2a72a2ff94148c3bb35da2904bf`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` del rango.
- **Alcance:** rango completo, con foco en `73e9cca` y en C4 y S4.
- **Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md` (declarado por la lente).
- **Aprobaciones del dueño** (script instalado, ejecutado por la lente): las tres con código 0 y mensaje completo.
  - Aprobación: «continua modo sin pausa», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 542d1f6b-2f30-48fe-9f12-ccf85723cf1c
  - Aprobación: «apruebp», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 20d8dc75-e592-4db8-8a19-259a01cccda5
  - Aprobación: «si amplia la lista», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 57a3494d-08ee-480c-b6a1-ce360e5925ae
- **Resultado:** sin hallazgos: C4 y S4 quedan corregidos y con test.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|

- **Hecho del que depende:** las tres anotaciones reales siguen fallando (líneas 32, 44 y 46) y `node --test` pasa (8 en verde).
- **Previos:** ninguno.
- **Descartados:** etiquetas con otras marcas (`a)`, `•`, HTML, tachado) no se ven y no están en uso; expresiones sin retroceso excesivo; sin secretos ni cambios de permisos o dependencias.
