# Design

## Context

El criterio se detecta al cerrar una revisión y está escrito en `standards/method-feedback.md` y en `skills/revisar-cambio/SKILL.md` («Criterio que se repite»). «Usage observation» ya dice «propose the change as an issue in the repository that holds it».

## Goals / Non-Goals

**Goals:** que un error repetido termine en algo que falle solo, cuando se pueda.

**Non-Goals:** un control que compruebe esta misma conducta, catálogo de controles y revisar correcciones antiguas.

## Decisions

- **Orden fijo: diseño, tipos, lint o CI, test, regla.** Se toma el primero que sirva; va de lo que no deja cometer el error a lo que solo lo pide.
- **El detalle vive en `method-feedback.md`** y la skill lo nombra en vez de repetirlo: una regla en un solo lugar.
- **El issue va donde vive el control.** Un test o un lint de una app es trabajo de esa app; una regla común es `estandar` en el catálogo. Alternativa descartada: seguir abriendo siempre `estandar`, que deja en el catálogo trabajo que es de un proyecto.
- **El control se prueba al implementarlo, no al proponerlo:** el borrador nombra el caso; así cerrar una revisión no exige programar.

## Arquitectura

No toca `src/` fuera de los tests de contenido.

## Estándares

- Integraciones, «Reglas y skills para agentes de código»: texto en inglés en el anexo, sin sintaxis de un agente; test de `SKILL.md`.
- «Evaluación de comportamiento no determinista» está en evaluación; se aplica porque el requerimiento pide comparar con casos antes de adoptar el texto. Casos inventados a partir de correcciones reales, versión anterior contra la nueva, 3 corridas por caso, umbral 2 de 3 (3 de 3 en «no crear el issue sin aprobación»).

## Risks / Trade-offs

- **Proponer controles que nadie construye** → el issue queda en el backlog del dueño, que decide.
- **Un control frágil** (un test que fija frases) puede aportar menos que la regla → el borrador dice qué caso haría fallar; si no puede nombrarlo, no es un control.
- **Es una norma de conducta:** nada comprueba que el agente la siga.

## Modo sin pausas

Aprobación: «continua modo sin pausa», 2026-12-27, sesión 537c773f-248d-4e3e-99bf-17c0ee63b132, mensaje 7ac44532-e4c2-4c02-a704-258fc235f083

## Decisiones del agente

Tomadas en modo sin pausas al corregir los hallazgos delegados, fuera del alcance de la propuesta:

- `method-unattended.md` y `method-autonomous.md` nombran el issue de control entre lo que espera al dueño (C3, S2).
- El anexo pide describir en general el caso cuando el issue va a otro repositorio (S1) y descartar el control sin caso pasado (C4).
