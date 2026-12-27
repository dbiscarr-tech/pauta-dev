Rango: 6781cec0daa3a06eccb43ea1c7e660c1644573a0..cfd56534760adc6070b1ae0c3aae14d38f0b669f

Modelo que responde: `claude-sonnet-5-6`

## 1. Revisión de código

- **Quién:** Claude (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `6781cec0daa3a06eccb43ea1c7e660c1644573a0...cfd56534760adc6070b1ae0c3aae14d38f0b669f`.
- **Independiente:** sí (contexto limpio). El modelo coincide con el que figura como implementador, cosa que la lente de código admite.
- **Modo sin pausas:** activado por el dueño (solo para clasificar).
- **Implementó:** Claude Code (modelo `Claude Sonnet 5.6`), según los `Co-Authored-By` de los dos commits del rango.
- **Alcance:** `src/approval-records.test.ts`, `standards/security.md`, la fila RQ-078 y los artefactos del change. Preguntas: si la detección cumple spec, design y proposal, si hay falsos positivos o negativos fuera de los límites declarados, si los casos históricos son los reales y si hay quien llame al código.
- **Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`, `method-unattended.md`, `method-change-types.md`.
- **Resultado:** 3 hallazgos (1 medio, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · src/approval-records.test.ts:33 la lista `aprob\|decidi\|activad` no ve «aprueba», «apruebo», «ratifica», «autorizó» ni «Decisión», y los límites declarados en standards/security.md:72 no dicen que dependa de esas palabras. Escenario: «El dueño aprueba la propuesta («si», 2026-12-27).» sin registro → `incomplete` devuelve `[]`, igual con «El dueño autorizó omitir el control («si», 2026-12-27).», aunque la spec exige que falle una mención en prosa de una aprobación con cita y fecha. El proposal aprobado enumera «aprob…, decidi…, activad…», así que ampliar la lista o declarar el límite es una elección | Media | espera al dueño | Pendiente |
| C2 · src/approval-records.test.ts:18-19 `RECORD_LINE` admite la etiqueta en negrita, pero `RECORD` exige `Aprobación: «` contiguo, y un registro completo en negrita se reporta como incompleto. Escenario: `**Aprobación:** «si», 2026-12-27, sesión <uuid>, mensaje <uuid>` (con o sin viñeta) → `[1]`, y `npm run check` falla con un mensaje que pide anotar lo que ya está anotado. Ningún test cubre el registro completo en negrita | Baja | delegable | Pendiente |
| C3 · src/approval-records.test.ts:19 una línea `Aprobación` incompleta no se reconoce si va como `**Aprobación**:` (los dos puntos fuera de la negrita), en lista numerada o en cita `>`. Escenario: `**Aprobación**: «si», 2026-12-27`, `1. Aprobación: «si», 2026-12-27` o `> Aprobación: «si», 2026-12-27` → `[]`. La spec dice que una línea `Aprobación:` incompleta debe fallar, y estas formas no están entre los límites declarados | Baja | delegable | Pendiente |

- **Hecho del que depende:** que la detección falle con las tres anotaciones incompletas reales tal como estaban y pase con el repositorio actual. Comprobado:
  - `node --test src/approval-records.test.ts` → 5 en verde.
  - Con `node --input-type=module -e`, aplicando `incomplete` a `git show <commit>:<design.md>` → 46115e6 falla en la línea 32, b467784 en la 44 y 0e9a240 en la 46, como dice la evidencia de la tarea 1.1.
  - Los ejemplos de C1 a C3 se comprobaron igual, con datos inventados.
  - No corrí `npm run check` completo: la evidencia 2.2 (396 en verde) queda sin probar por esta lente.
- **Previos:** ninguno. Ningún previo de seguridad.
- **Descartados:**
  - Ningún otro archivo llama a `incomplete`, y el test no reescribe ni debilita un control anterior (`verificar-aprobacion.mjs` no cambia).
  - El texto de `standards/security.md` anterior al agregado se conserva. El ancla de `src/content.test.ts:997` sobre el formato del registro no se toca.
  - `isChecked` copia el patrón de `src/review-raw.test.ts`: exime hasta RQ-075 y revisa los posteriores, los sin número y los en curso.
  - Las líneas de archivados que hoy se detectarían (RQ-042, 043, 048, 057 y 071) están en changes exentos.
  - Que una de varias citas de la línea baste está declarado en el proposal («alguna de sus citas»), aunque la entrada del catálogo no lo dice.
  - La exención por «sin verificar» en toda la línea es la que piden la spec y el proposal.
  - La aprobación de un `review.md` cuyo registro está solo en `design.md` fallaría: es lo que pide «en el mismo archivo».
  - El diff no crea ni cambia pantallas ni dependencias.
