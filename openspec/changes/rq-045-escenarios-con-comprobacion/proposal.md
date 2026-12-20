## Why

RQ-045 (#65, origen #52): las specs tienen 257 escenarios en 24 specs vivas, y la Definición de terminado pide «tests de la lógica central y del comportamiento clave», pero ninguna regla une un escenario con su comprobación. Un requisito crítico puede quedar solo escrito y nadie lo nota. No se sabe si pasa: nunca se midió. Tras RQ-044 el criterio es el mismo: no agregar texto a las reglas sin una brecha medida.

## What Changes

- **Primero se mide** (tareas 1.x), con umbrales escritos antes de correr:
  1. *Cobertura hoy*: de los escenarios de 6 changes archivados (de tipos distintos), cuántos tienen una comprobación identificable (test, ancla de texto o comprobación manual anotada).
  2. *Detección*: un diff inventado con 3 escenarios nuevos, uno sin comprobación, y un control con los 3 cubiertos; 3 corridas de la lente de código actual de `/revisar-cambio` por caso.
- **Si no hay brecha** (cobertura de 90 % o más, o la revisión actual señala el escenario sin comprobación en 2 de 3 y no inventa en el control), el requerimiento se descarta (❌) sin editar reglas, y el resultado queda en `docs/evaluacion-comportamiento.md`.
- **Si hay brecha**, se prueban las dos salidas con los mismos casos y se adopta la más barata que pase el umbral: (B) evidencia por escenario en `tasks.md`, que `/revisar-cambio` contrasta, o (D) activar el flujo `/opsx:verify` de OpenSpec 1.13.2 (ya incluido, no activado aquí). Solo entonces se escribe la regla, la entrada del catálogo (`standards/delivery.md`) y su ancla en el test.
- Alcance si se adopta: donde vale el punto 1 de la Definición de terminado (app web, biblioteca, contenido, infraestructura); en análisis o decisión y trámite no aplica.
- Fuera de alcance: especificaciones ejecutables (Gherkin) y un script que vincule nombres de test con escenarios (frágil entre español e inglés y para contenido).

## Capabilities

### New Capabilities

### Modified Capabilities
- `change-review`: la revisión contrasta cada escenario nuevo o modificado con su comprobación (solo si se adopta).

## Impact

`docs/evaluacion-comportamiento.md` y, solo si se adopta, `skills/revisar-cambio/SKILL.md`, `openspec/config.yaml`, `standards/delivery.md` y `src/content.test.ts`. Necesidades: entrega. Sin dependencias nuevas.
