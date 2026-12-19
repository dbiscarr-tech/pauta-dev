## Context

`standards/security.md` tiene una entrada «Agentes de código» y el método ya pide un tipo de solo lectura para quien investiga («Tools by role» en `global/METODO.md`); `/revisar-cambio` ya lo cumple con sus lentes. Faltan la regla en el catálogo y su comprobación.

## Goals / Non-Goals

**Goals:** que los tres criterios estén en el catálogo y que la revisión de seguridad los compruebe.

**Non-Goals:** auditar hacia atrás las reglas y controles que ya existen; definiciones de subagentes (RQ-030); cambiar `global/METODO.md` más allá de los disparadores de la revisión (RQ-031 lo adelgaza).

## Decisions

- **Tres entradas propias**, no viñetas en «Agentes de código»: las excepciones y los controles parciales también valen para apps e infraestructura, no solo para agentes.
- **Comprobación en `/revisar-cambio`** (una viñeta en su paso 3). Sin ella, la «Verificación» de cada entrada no la haría nadie. Se descartó un test automático: son criterios de lectura, no patrones de texto.
- **Estado «adoptado»** para las tres, incluida #18.
- **Quién aprueba una excepción** (decisión del dueño, S1): el dueño o la persona que fijen las reglas, nunca un agente ni un subagente.
- **La tabla de riesgo y el punto 3 del método** activan la seguridad con las reglas sobre excepciones, subagentes y controles parciales (decisión del dueño, C3).

## Arquitectura

No aplica: solo contenido y un test de anclas.

## Estándares

- Seguridad: se amplía `standards/security.md`, junto a la entrada adoptada «Agentes de código: privilegios y entradas no confiables» (mínima agencia). Las tres son criterio propio, con origen en las revisiones citadas en cada issue; no se corrió `/evaluar-estandares` para buscar una norma externa.

## Risks / Trade-offs

- [El tipo de solo lectura no existe en todos los agentes] → la entrada dice «donde el agente lo ofrezca» y que sin él es norma de conducta.
- [Reglas actuales que no cumplan los criterios] → las que encontró la revisión quedan para RQ-033 (#30): la revisión omitida en un change de análisis y la revisión en la misma sesión, sin aprobador; los subagentes de `disenar-interfaz` sin tipo de solo lectura; y el informe sin nombrar en «Tools by role».
