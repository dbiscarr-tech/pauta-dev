# Proposal

## Why

RQ-068 (#120): el método pide probar la app en ejecución, pero no pide dejar escrito cómo hacerlo en cada proyecto. En las sesiones guardadas, `security-strategy-tracker-ia` se levantó en 12 (mediana de 4 consultas previas, máximo 12) y `travel-operations-platform` en 4 (mediana 6, máximo 13), con puertos, modo (`next dev` o `next start`) y base aislada distintos entre sesiones. La medida es aproximada: cuenta lecturas de `package.json`, README y variables antes del primer arranque, no todas son redescubrimiento, y no mide tiempo ni contexto.

## What Changes

- Cada app web tiene una **guía de verificación** en `docs/probar-la-app.md`: preparar la base aislada, levantar, saber que está lista, comprobar que la instancia es la propia, recorrido mínimo, evidencia y limpieza.
- La escribe el agente la primera vez que le toca probar la app y no existe; queda dada por buena solo después de ejecutarla entera.
- La mantiene el change que cambia cómo se prueba la app. Si la app está rota, se reporta: la guía no se reescribe para que pase.
- El procedimiento va en el anexo nuevo `standards/method-app-check.md`. El punto 4 de la «Definición de terminado» solo lo nombra.
- La plantilla `AGENTS.md` de `/nuevo-proyecto` anota la guía entre lo que se hace desde el primer commit con código.

Fuera de alcance, para otro requerimiento si la guía demuestra servir: un archivo por función de la app con su recorrido, una skill propia que genere la guía y aplicar la guía a los proyectos que ya existen.

## Capabilities

### New Capabilities
- `app-verification-guide`: qué contiene la guía de verificación de una app, quién la escribe y cuándo, y cómo se mantiene.

### Modified Capabilities

## Impact

- `global/METODO.md` (punto 4), `standards/method-app-check.md` (nuevo), `skills/nuevo-proyecto/plantillas/AGENTS.md`, `skills/revisar-cambio/criterios-codigo.md`, `docs/metodologia.md`, `src/content.test.ts`.
- Necesidades: integraciones (reglas para agentes), seguridad (un archivo del proyecto con comandos que el agente ejecuta) y entrega (prueba antes del PR).
- Revisión de seguridad: obligatoria, porque toca reglas y skills.
