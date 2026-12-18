# Observabilidad

Logs, trazas, métricas y errores. Formato y estados: `README.md`.

### Logs
- Estándar: JSON con nivel, trace id y sin datos personales; `debug` e `info` a stdout, `warn` y `error` a stderr · Estado: adoptado, nuevo (2026-09-29; canal según el nivel desde 2026-09-30)
- Cuándo se exige: siempre, desde el día uno
- Descartado: `console.error` y `console.warn` sueltos (lo que hay hoy); todo a stdout (la plataforma toma el nivel del canal, no del JSON: los errores se verían como info y no se podría filtrar por nivel)
- Implementación: logger propio en el módulo de servidor del kit compartido
- Verificación: test del logger (formato, nivel, canal según el nivel y que no escribe datos personales)

### Trazas y métricas
- Estándar: OpenTelemetry, W3C Trace Context y sus convenciones semánticas; exportador OTLP configurado por variable de entorno, sin backend fijo · Estado: adoptado; se activa cuando haya backend (2026-09-29)
- Cuándo se exige: cuando haya un backend de observabilidad
- Descartado: SDK de un proveedor de observabilidad
- Implementación: en `src/instrumentation.ts`, que ya se usa para el arranque de la base y tiene que convivir con él
- Verificación: por definir al activarlo

### Errores
- Estándar: las excepciones se registran en la traza de OpenTelemetry · Estado: adoptado (2026-09-29)
- Cuándo se exige: con OpenTelemetry
- Descartado: SDK de un proveedor de errores
- Implementación: por definir al activar OpenTelemetry
- Verificación: por definir al activarlo
