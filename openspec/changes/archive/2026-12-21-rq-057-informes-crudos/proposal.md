# Proposal

Tipo: metodología o contenido

## Why

RQ-057 (#88). La auditoría de IA del 2026-12-21 (`docs/auditoria-ia-2026-12-21.md`, hallazgo M3) encontró que la sesión que implementó consolida `review.md` a partir de lo que devuelven los revisores, y que no se guarda lo que dijo cada uno: si al consolidar baja una severidad Alta a Media o cambia «espera al dueño» por «delegable», nada lo detecta. También puede acotar el rango o los archivos del encargo para que el revisor no vea una parte. Decisión de Diego (2026-12-21): abrir estos requerimientos en el orden de costo creciente acordado.

## What Changes

- **Informe crudo por lente:** la sesión guarda lo que devuelve cada revisor, sin cambiarlo, en `openspec/changes/<change>/review-raw/<n>-<lente>.md` (`<n>` es el número de la sección de `review.md`; `<lente>` es `codigo` o `seguridad`) y lo commitea antes de escribir `review.md`.
- **Formato del informe:** el encargo pide que el revisor devuelva su primera línea como `Rango: <base>..<cabeza>` y sus hallazgos en la misma tabla de `review.md` (mismos números C y S, severidad y clasificación).
- **Test:** compara cada fila C o S de `review.md` con la del informe crudo (misma severidad y misma clasificación), y que no falte ninguna fila del informe en `review.md`. Aplica a los changes en curso con `review.md` y a los archivados desde este.
- **Rango fijado por la skill:** el rango del encargo es `git merge-base main HEAD` hasta la cabeza, calculado por la skill; la sesión no lo elige (solo el dueño, con el argumento, en un mensaje propio).

Fuera de alcance: probar que el informe guardado es idéntico al que devolvió el subagente (la sesión copia el texto; límite declarado), y reescribir las revisiones ya archivadas.

## Capabilities

### New Capabilities

### Modified Capabilities
- `change-review`: el informe crudo de cada lente, el rango fijado por la skill y el test que lo contrasta con `review.md`.

## Impact

- `skills/revisar-cambio/SKILL.md` (encargo, rango y consolidación), `src/review-raw.test.ts` (nuevo), `src/content.test.ts` (anclas) y `standards/security.md` (límite declarado). No cambia `global/METODO.md` (su margen de tamaño es de 271 bytes).
- Necesidades: entrega y seguridad (integridad de la revisión). Toca la skill de revisión, una regla que controla agentes: lleva revisión de seguridad.
- Costo de velocidad: un archivo y un commit más por revisión; sin costo apreciable.
