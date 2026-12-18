Tipo: metodología o contenido

## Why
RQ-015 (#92). El modo orquestador dice quién verifica y commitea, pero no qué herramientas recibe cada subagente, cuándo avisa, cuánto informa ni cuándo trabajar en paralelo. En proyecto-plugins, el coordinador llegó a ser el 43 % del consumo en un corte, probablemente por avisos y preguntas de avance (inferido, no medido por separado).

## What Changes
- Cada encargo a un subagente indica sus herramientas según el rol y su plazo.
- La sesión avisa solo inicio, bloqueo y término, y el avance en el chat es breve.
- Paralelo: investigar sí; implementar solo con archivos distintos y un árbol de trabajo por subagente.
- Un solo nivel de subagentes, salvo la revisión por lentes de `/revisar-cambio`.

Decisiones de Diego (2026-12-08): adoptar los ajustes en el método global sin esperar su prueba en RQ-004 de proyecto-plugins. No se adoptan el asistente siempre encendido, la proactividad ni la memoria de todo.

## Capabilities

### New Capabilities
Ninguna.

### Modified Capabilities
- `change-review`: reglas de delegación del modo orquestador.

## Impact
`global/METODO.md`, `GUIA.md` y `src/content.test.ts`. Necesidades: seguridad (privilegios de agentes) y entrega.
