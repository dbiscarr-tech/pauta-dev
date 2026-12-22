## Context

`/revisar-cambio` lanza un subagente por lente y la sesión consolida un solo `review.md` «sin cambiar la severidad ni la clasificación». Es una regla que nada comprueba: lo que dijo cada revisor solo existe en la conversación. En `review.md` cada hallazgo es una fila `| C1 · … | Severidad | Clasificación | Decisión |` y las secciones se numeran (`## 1. Revisión de código`, `## 2. Revisión de seguridad`).

## Goals / Non-Goals

- Goals: que el cambio de severidad o de clasificación al consolidar sea detectable; que el rango lo fije la skill.
- Non-Goals: probar que el informe guardado es idéntico al del subagente (límite declarado); reescribir revisiones archivadas.

## Decisions

1. **Archivo:** `review-raw/<n>-<lente>.md`, con `<n>` la sección de `review.md` y `<lente>` `codigo` o `seguridad`. Texto tal cual lo devolvió el revisor. Se commitea antes de escribir `review.md`, para que el historial de git muestre que no se tocó después.
2. **Formato del informe (lo pide el encargo):** primera línea `Rango: <base>..<cabeza>` (SHA completos) y la tabla de hallazgos con las columnas Hallazgo, Severidad y Clasificación, numerados con la letra de su lente.
3. **Qué compara el test** (`src/review-raw.test.ts`, funciones puras sobre texto más una recorrida del repositorio):
   - cada fila C o S de una sección de `review.md` existe en el informe de su lente (C en `codigo`, S en `seguridad`) con la misma severidad y clasificación;
   - cada fila del informe aparece en `review.md` (no se quita un hallazgo al consolidar; un duplicado se deja como fila: la de código se queda y dice «duplica S1», y la de seguridad dice «duplica C2»);
   - excepción documentada de la skill: si dos lentes dan el mismo defecto, la fila S toma la severidad más alta; la fila lo dice («duplica C2») y el test solo acepta que suba a la severidad del informe de la fila citada, que debe ser de la otra lente (puede estar en otra sección);
   - el SHA de la cabeza de `Rango:` coincide con el de «sobre `<base>...<commit>`» de la sección.
4. **A quién se exige:** a los changes en curso con `review.md` y a los archivados desde `2026-12-21-rq-057` (orden alfabético del nombre); los anteriores no tienen informes. Una sección con «Independiente: no» (la misma sesión revisó, sin subagente) no tiene informe aparte y queda exenta.
5. **Rango:** la skill lo calcula (`git merge-base main HEAD` y la cabeza) y lo pone en cada encargo; solo el dueño lo cambia con el argumento, en un mensaje propio. Los archivos de contexto del paso 1 se listan en el encargo desde la skill, no a gusto de la sesión.
6. **Límite declarado** (`standards/security.md`): la sesión copia el informe y nada prueba que sea idéntico a lo que devolvió el subagente; el commit anterior a `review.md` lo hace visible en la revisión del PR, no imposible. El test detecta el cambio entre el informe guardado y `review.md`, no un informe adulterado.

## Risks / Trade-offs

- Un archivo y un commit más por revisión (casi sin costo).
- Si un revisor devuelve la tabla con otro formato, el test no encuentra filas y falla: el encargo pide el formato y la skill lo repite al consolidar.

## Arquitectura

No es una app. La lógica de comparación son funciones puras sobre texto, en `src/review-raw.test.ts`; no entran en el instalador ni en `src/domain/`.

## Estándares

- Agentes de código (`standards/security.md`): se declara el límite del control (decisión 6).
- Hallazgo M3 de `docs/auditoria-ia-2026-12-21.md`: «regla + test» con el rango fijado por la skill.
