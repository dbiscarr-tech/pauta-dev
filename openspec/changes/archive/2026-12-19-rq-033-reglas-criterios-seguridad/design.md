# Design

## Context

Ver proposal.md. Las reglas son texto en `global/METODO.md` y dos skills; `src/content.test.ts` comprueba anclas.

## Goals / Non-Goals

**Goals:** que los cuatro puntos del hallazgo S3 cumplan `standards/security.md`.

**Non-Goals:** definiciones de subagentes por rol (RQ-030), adelgazar las reglas (RQ-031), cambiar permisos del instalador.

## Decisions

1. **Análisis o decisión**: estrechar la omisión en vez de agregar aprobador. Si el diff no cumple ninguna condición de seguridad, lo omitido es solo la revisión de código de un documento. Descartado: pedir aprobación al dueño en cada documento (una espera más sin riesgo que cubrir).
2. **Sin contexto limpio**: aprobación del dueño solo para la lente de seguridad. Se suma a lo crítico de «Automatic mode». Descartado: prohibirla (un agente sin subagentes quedaría sin camino); declararla control parcial (no hay un enumerado de lo que cubre).
3. **Recorrer**: el tipo más restringido con navegador; lo que no impida se declara norma de conducta. Descartado: tipo de solo lectura sin navegador (no se podría recorrer).
4. **Informes**: nombrarlos en «Tools by role»: `/auditar-normas` → `docs/auditorias/AAAA-MM-DD.md` (o el scratchpad, como dice la skill), `/recorrido-arquitectura` → `docs/arquitectura/<caso>.md`, `/disenar-interfaz` → `docs/interfaz.md` (sus prototipos cuentan como implementar). Descartado: «el que nombre su skill» (es lo que el hallazgo objeta). Un test compara la lista con las skills.

## Estándares

- Seguridad, «Excepciones a un control de seguridad» (`standards/security.md`): decisiones 1 y 2. La aprobación la da el dueño, nunca un agente, y queda anotada antes de la revisión.
- Seguridad, «Solo lectura de los subagentes»: decisiones 3 y 4.

## Arquitectura

No toca código del instalador; solo contenido y su test.

## Risks / Trade-offs

- La aprobación y el solo lectura sin tipo siguen siendo norma de conducta → las reglas no los presentan como control técnico.
- Más texto en `METODO.md`, que RQ-031 quiere adelgazar → frases cortas, sin secciones nuevas.

## Decisiones del dueño

- 2026-12-19: Diego aprueba la propuesta con sus cuatro decisiones.
- 2026-12-19: Diego decide corregir C2 y S1 a S5 de `review.md` como se propuso; la aprobación sin contexto limpio vale por corrida.
