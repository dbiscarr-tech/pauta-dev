# API

Estándares para una API HTTP con consumidores fuera de la app. Hoy no hay ninguna (solo `/api/health` y `/api/cron`); la primera será la de la plataforma de venta. Formato y estados: `README.md`.

### Contrato de una API HTTP
- Estándar: OpenAPI 3.1, generado desde los esquemas Zod · Estado: adoptado (2026-09-29)
- Cuándo se exige: API con consumidores externos (la primera: la plataforma de venta)
- Descartado: OpenAPI 3.2 (publicada en sept. 2025) hasta que las herramientas la soporten; contrato escrito a mano, que se separa del código
- Implementación: por definir al construir la plataforma de venta
- Verificación: el documento se genera en el build y un test falla si una respuesta no cumple su esquema

### Errores de una API HTTP
- Estándar: RFC 9457 (Problem Details) · Estado: adoptado (2026-09-29)
- Cuándo se exige: con OpenAPI
- Descartado: formato propio `{error}` (cada consumidor lo reaprende)
- Implementación: por definir; en el kit (`shared-kit.md`)
- Verificación: test de contrato de las respuestas de error

### Semántica y reintentos
- Estándar: RFC 9110 (métodos, códigos de estado y encabezados); `Idempotency-Key` en los POST que crean · Estado: adoptado (2026-09-29)
- Cuándo se exige: con OpenAPI
- Descartado: —
- Implementación: por definir
- Verificación: test que repite un POST con la misma clave y obtiene el mismo recurso, sin duplicarlo
