## Why

RQ-019 (#107), primera parte (estándar, #109). Las apps salen con menús largos y sin un criterio para elegir entre submenú y pestañas. En el piloto (security-strategy-tracker, RQ-173) el dueño vio demasiadas opciones abiertas, sin pantalla de entrada y con menús difíciles de distinguir de los submenús.

## What Changes

- `standards/ui.md`: la regla de navegación (lugares en el menú, vistas de una misma cosa en pestañas, menú plano con pocas páginas, sin tercer nivel y pantalla de entrada), que reemplaza a los espacios plegables.
- `/analizar-ux`: cuando el change toca la navegación, aplica la regla y compara las dos formas contando clics.

El resto de RQ-019 (interfaz a nivel de producto) sigue pendiente. El dueño aprobó la regla el 2026-12-16.

## Capabilities

### New Capabilities

### Modified Capabilities

- `ux-analysis`: la navegación se recomienda con la regla del catálogo.

## Impact

- `standards/ui.md`, `skills/analizar-ux/SKILL.md`, `src/content.test.ts`.
- Necesidades: interfaz. Las apps existentes la adoptan cuando un requerimiento toque su menú. El menú del kit compartido todavía pliega espacios.
