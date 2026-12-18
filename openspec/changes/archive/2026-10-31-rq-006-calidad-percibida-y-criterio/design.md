# Design

## Context

Ver proposal.md. Hoy `standards/ui.md` tiene «Pantallas», «Accesibilidad» y «Experiencia de uso y carga cognitiva», y la verificación de UX mide pasos, decisiones y mensajes de error contra el `design.md`. No hay una comprobación de coherencia visual ni de estados. El proceso para convertir una corrección en regla ya existe (issue `estandar`, «Proceso en cada funcionalidad» de `standards/README.md`); falta que alguien lo dispare.

## Goals / Non-Goals

**Goals:**
- Una comprobación corta y verificable de calidad percibida, usada en la prueba en la app y en `/revisar-cambio`.
- Que una corrección repetida de Diego llegue al proceso `estandar` sin depender de que él la recuerde.

**Non-Goals:**
- Una skill de diseño, una etapa «TASTE» o una capa nueva en el flujo.
- Evaluar gusto estético; detectar repeticiones con un script.

## Decisions

- **Entrada «Calidad percibida» en el catálogo de `ui.md`**, con el formato de `standards/README.md`. Criterios de sí o no: (1) usa el patrón de «Pantallas» y los componentes y tokens de la app, sin estilos propios; (2) a lo sumo una acción principal visible; (3) los estados que la pantalla tiene (vacío, carga, error) con texto propio, no tabla en blanco ni mensaje técnico; (4) textos reales (sin «Lorem», «Untitled», «Click here») y en el idioma de la app; (5) comparada con la pantalla existente más parecida: mismo orden, etiquetas y espaciado (si no hay una parecida, «no aplica», anotado en la evidencia). Alternativa descartada: adoptar Taste Skill: es una skill de frontend para Cursor y Claude Code que duplicaría `ui.md` y su criterio es subjetivo.
- **Sin norma externa.** No existe un estándar verificable para «gusto»; la búsqueda del 2026-10-31 solo halló opinión. La entrada lo declara («criterios propios; referencia: satisfacción de ISO 9241-11») y no finge una norma.
- **Gravedad Baja o Info.** Un criterio de calidad percibida no bloquea por sí solo; es delegable según la clasificación existente. Sube solo si rompe lo que promete el `design.md`.
- **Corrección repetida: el agente propone, no actúa.** Crear un issue es visible hacia afuera, así que requiere la aprobación de Diego. La búsqueda es manual (`grep` en `review.md` archivados): suficiente por ahora y sin script (YAGNI).

## Estándares

- **Interfaz:** se agrega la entrada «Calidad percibida» a `standards/ui.md`; se cumple a sí misma con el formato de `standards/README.md`. Desviaciones: ninguna.

## Risks / Trade-offs

- Los criterios pueden quedar como casilla que se marca sin mirar. Mitigación: cada uno exige evidencia (la pantalla o el código) y la revisión es independiente.
- La búsqueda de repeticiones depende de que el agente la haga. Si en la práctica se omite, se evalúa un script en una fase posterior.
