## Context

`medir` (`src/medir.ts`) obtiene las revisiones con `readReviews(projectDir)`, que recorre `openspec/changes/` en disco. Los PR e issues ya vienen de `gh` y son los mergeados, así que solo las revisiones se desalinean. El conteo de «corregidos» usa `decision.startsWith("Corregido")` en `src/domain/metrics.ts`.

## Goals / Non-Goals

**Goals:** que las revisiones medidas sean las de `origin/main`; que las decisiones en negrita y las que anteceden «Corregido» con la decisión del dueño cuenten.

**Non-Goals:** `git fetch`; ampliar qué palabras cuentan como corregido; cambiar PR e issues.

## Decisions

- **D1. `git ls-tree` y `git show` sobre `origin/main`** (`readReviewsFromRef`), solo lectura y sin dependencias nuevas. Se ignora lo que solo está en la carpeta o en la rama.
- **D2. Sin `origin/main`, vuelve al disco y avisa** (`fromDisk`), en vez de fallar: la herramienta sigue sirviendo en proyectos sin remoto. El aviso dice que puede incluir changes sin mergear.
- **D3. Sin `fetch`.** `medir` es de solo lectura; mide el último `origin/main` que se bajó. Si está viejo, se hace `git fetch` antes.
- **D4. «Corregido» sin negrita y con prefijo del dueño.** `isFixed` quita los `*` y acepta `Corregido…` o `(Opción|Decisión)…. Corregido`. No se cuentan «Resuelto» ni «Se deja como está», para no inventar su sentido.

## Arquitectura

`isFixed` es regla pura de `src/domain/metrics.ts` (sin disco); el acceso a git va en `src/infrastructure/reviews.ts`; `medir.ts` solo compone y avisa.

## Estándares

- Observabilidad y entrega: no aplican (herramienta de medición del repositorio).
- Seguridad, «Agentes de código»: solo lee, no ejecuta texto del repositorio; `git` se llama con argumentos fijos y sin shell.

## Risks / Trade-offs

- `origin/main` desactualizado da una cifra vieja: se documenta (D3).
- Un proyecto cuya rama principal no es `main` cae al disco con aviso; se amplía si aparece el caso.
