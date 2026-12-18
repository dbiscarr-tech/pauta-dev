# Design

## Context

Ver proposal.md. El repositorio ya separa `src/domain/` (reglas puras, sin disco ni CLI; lo comprueba `src/architecture.test.ts`) de `src/infrastructure/` (disco) y un punto de entrada en `src/`. Los datos existen: `review.md` con tabla de hallazgos (severidad, clasificación, decisión), git, y `gh` para PR e issues.

## Goals / Non-Goals

**Goals:**
- Una lectura rápida y repetible del flujo de un proyecto.
- Reutilizar la estructura de capas del instalador.

**Non-Goals:**
- Tablero, histórico, umbrales, gate o alertas.
- Medir tokens, líneas de código o despliegues.

## Decisions

- **Script del repositorio, fuera del binario `ia_dev`.** Se corre con `npm run medir -- <ruta>` (punto de entrada `src/medir.ts`, Node 24 ejecuta TypeScript) y no es un subcomando de `ia_dev setup`: la medición es de Diego, no de los clientes que instalan el paquete. Alternativa descartada: subcomando `ia_dev medir`, que lo publicaría en el paquete sin que nadie más lo necesite (YAGNI).
- **Cálculo puro en `src/domain/metrics.ts`:** recibe datos ya leídos (filas de hallazgos, PR, issues) y devuelve las medidas; se prueba sin disco ni red. La lectura de `review.md`, `git` y `gh` va en `src/infrastructure/`, igual que el resto del instalador.
- **Definiciones:**
  - tiempo de issue a merge: de la creación del issue al merge del PR que lo cierra (`closingIssuesReferences`), con mediana y cantidad;
  - hallazgos por revisión y % corregido: filas de la tabla de cada sección de `review.md`; cuenta como corregido una decisión que empieza con «Corregido»;
  - Altos o Críticos por change: filas con esa severidad, agrupadas por change;
  - % de revisiones independientes: el campo «Independiente» de cada sección; solo «sí» cuenta como independiente («parcial» y «no» no suman), y un `review.md` sin esa línea (anterior a RQ-003) cuenta como «no»;
  - PR de arreglo: PR mergeados de una rama `fix/` dentro de 14 días del merge de un PR de rama `feat/`, como proxy de la tasa de fallos por cambio;
  - tamaño del PR: adiciones más borrados, con mediana.
- **Mediana, no promedio:** con pocos datos un valor extremo domina el promedio.
- **`gh` requerido:** si no está disponible o no hay repositorio, el script muestra las medidas de `review.md` y avisa que faltan las de GitHub, en lugar de fallar.

## Estándares

- **Observabilidad:** `standards/observability.md` cubre logs, trazas, métricas y errores de las apps; no hay entrada sobre medir la metodología. Se sigue el criterio de DORA 2026 (medir flujo y retrabajo, no volumen ni tokens, sin usar una métrica como meta), fuente secundaria: lo declara `docs/metodologia.md`. Desviaciones: ninguna.

## Risks / Trade-offs

- Las cifras con pocos datos engañan. Mitigación: cada medida muestra su cantidad de datos y se usa la mediana.
- El formato de `review.md` varía entre proyectos (filas de relleno, severidad con nota). Mitigación: el parseo toma la severidad por su primera palabra e ignora las filas de relleno; un `review.md` que aun así no se pueda leer se omite y se avisa con su ruta y el motivo, y se mide el resto (decidido por Diego en la revisión, C1).
- «PR de arreglo dentro de 14 días» es un proxy, no la tasa de fallos real. Se documenta como proxy.
