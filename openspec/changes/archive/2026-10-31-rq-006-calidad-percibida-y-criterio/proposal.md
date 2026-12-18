# Proposal

## Why

RQ-006 (#65). Un análisis de «taste» (el criterio humano como cuello de botella cuando la IA hace barata la ejecución) concluyó que la metodología ya lo cubre en lo esencial: Diego decide lo importante, el criterio está escrito en `standards/` y la revisión separa lo delegable de lo que espera a Diego. Quedan dos huecos. Las pantallas se prueban por pasos, decisiones y mensajes de error, pero nada revisa si una pantalla sale genérica o incoherente con el resto de la app. Y una corrección que Diego repite en varias revisiones no se convierte en regla: depende de que él lo note. Quien usa las pantallas son las personas de cada app que Diego construye; la tarea que se resuelve es que un agente no entregue una pantalla que Diego tenga que rehacer por criterio.

## What Changes

- Nueva entrada «Calidad percibida» en `standards/ui.md`, con criterios verificables (no estéticos): la pantalla reutiliza el patrón y los componentes de la app, a lo sumo una acción principal, los estados que la pantalla tiene con texto propio, textos reales y en el idioma de la app, y comparación con la pantalla existente más parecida.
- Paso 4 de la «Definición de terminado» (`global/CLAUDE.md`): con pantallas, también se revisan esos criterios.
- `/revisar-cambio`: el criterio de UX incluye la calidad percibida; una diferencia es un hallazgo de severidad Baja o Info.
- Criterio recurrente de Diego: al cerrar una revisión, si una decisión de Diego corrige algo que ya corrigió en otro `review.md` (el agente lo busca en `openspec/changes/archive/`), se lo señala y propone un issue con etiqueta `estandar`, por el proceso existente de «Proceso en cada funcionalidad». El agente propone; no crea el issue sin su aprobación.
- Se actualizan las specs vivas `ux-analysis` y `change-review`, `docs/metodologia.md` y `GUIA.md`.
- Fuera de alcance: skill nueva de diseño, capa o etapa «TASTE» en el flujo, evaluación estética sin criterio verificable, detección automática de correcciones repetidas (script).

## Capabilities

### New Capabilities

### Modified Capabilities

- `ux-analysis`: agrega el requisito «Calidad percibida de las pantallas».
- `change-review`: agrega el requisito «Criterio recurrente de Diego pasa a regla».

## Impact

- `standards/ui.md`, `global/CLAUDE.md` (paso 4 de la «Definición de terminado» y «Flujo»), `skills/revisar-cambio/SKILL.md`, `docs/metodologia.md`, `GUIA.md`, `docs/REQUIREMENTS.md`, `src/content.test.ts` (anclas) y las dos specs vivas por delta.
- Necesidades del «Proceso en cada funcionalidad»: interfaz (la entrada nueva del catálogo). No toca API, datos, identidad, seguridad, observabilidad, integraciones ni entrega.
- Se instala en cada agente con `ia_dev setup`.
