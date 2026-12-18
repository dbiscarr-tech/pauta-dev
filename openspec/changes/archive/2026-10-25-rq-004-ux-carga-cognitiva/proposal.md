## Why

RQ-004 (#61): hoy la UX entra en la metodología solo al final y como reglas de patrones (`standards/ui.md`, paso 4 de la «Definición de terminado»). Nadie analiza antes de diseñar quién usa la pantalla, qué tarea intenta resolver ni cuánto le cuesta pensar, así que los problemas de uso se descubren con la app ya hecha.

## What Changes

- Estándar nuevo «Experiencia de uso y carga cognitiva» en el catálogo de `standards/ui.md`: análisis de usuario y tarea, carga cognitiva (Hick, Miller, divulgación progresiva, reconocimiento antes que recuerdo), heurísticas de Nielsen y accesibilidad cognitiva de WCAG 2.2 (3.3.7, 3.3.8, 3.2.6).
- Sección «Experiencia de uso» en el `design.md` de los changes que tocan pantallas (regla en `openspec/config.yaml`), junto a «Estándares» y «Pantallas»; el `proposal.md` nombra usuario y tarea.
- Skill nueva `/analizar-ux`, hermana de `/evaluar-estandares`: lee el change, `ui.md` y las pantallas existentes, y entrega el borrador de la sección con una recomendación. No decide ni toca código.
- El paso 4 de la «Definición de terminado» pide contar pasos, decisiones por pantalla y mensajes de error contra lo que prometió el `design.md`.
- `/revisar-cambio` agrega un criterio de UX para el diff (hallazgos Media o Baja, casi todos delegables).
- Se actualizan `docs/metodologia.md`, el `README.md`, `perfiles/personal.json` y `src/content.test.ts` (si lo requiere).

Fuera de alcance (YAGNI): investigación con usuarios reales, pruebas de usabilidad formales, métricas cuantitativas de carga cognitiva y cualquier exigencia en changes sin pantallas.

## Capabilities

### New Capabilities
- `ux-analysis`: cómo se analiza la experiencia de uso de un change con pantallas (sección del `design.md`, skill `/analizar-ux`, verificación en el paso 4).

### Modified Capabilities
- `change-review`: la revisión del diff incluye un criterio de UX cuando el change toca pantallas.

## Impact

- Contenido: `standards/ui.md`, `global/CLAUDE.md`, `skills/analizar-ux/SKILL.md`, `skills/revisar-cambio/SKILL.md`, `docs/metodologia.md`, `README.md`.
- Instalador: `perfiles/personal.json` (skill nueva), `src/content.test.ts`; sin cambios de lógica.
- Necesidades que toca: interfaz (catálogo de `ui.md`) y entrega (flujo y Definición de terminado). No toca API, datos, identidad, seguridad, observabilidad ni integraciones.
