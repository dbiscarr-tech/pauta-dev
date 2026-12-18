# Datos

Formatos de los datos que se guardan y se intercambian. Formato y estados: `README.md`.

### Fechas y horas
- Estándar: `timestamptz` en PostgreSQL; RFC 3339 en el intercambio · Estado: adoptado (2026-09-29)
- Cuándo se exige: siempre
- Descartado: `timestamp` sin zona horaria
- Implementación: ya aplicada en los productos propios
- Verificación: revisión del esquema; las fechas de la API y las exportaciones en RFC 3339

### Moneda
- Estándar: ISO 4217, cada monto con su moneda · Estado: adoptado (2026-09-29)
- Cuándo se exige: cuando hay montos
- Descartado: montos sin moneda (`numeric` solo)
- Implementación: ya aplicada en uno de los productos propios; otro guarda `numeric` sin moneda, anotado en su `docs/decisiones.md`
- Verificación: cada columna de monto tiene su columna de moneda

### Identificadores
- Estándar: `serial` interno; UUIDv7 (RFC 9562) cuando el id sale de la app · Estado: adoptado (2026-09-29)
- Cuándo se exige: el UUIDv7, en API pública, enlaces compartibles o sincronización con otros sistemas
- Descartado: exponer el `serial` hacia afuera (se puede enumerar); UUIDv4 (no ordena por tiempo)
- Implementación: `serial` en ambas apps; UUIDv7 por definir con su primer caso
- Verificación: las rutas y respuestas públicas no llevan el `serial`

### RUT
- Estándar: RUT chileno con dígito verificador (módulo 11) · Estado: adoptado (2026-09-29)
- Cuándo se exige: cuando hay RUT
- Descartado: —
- Implementación: por definir; una función pura del dominio
- Verificación: test del dígito verificador con casos válidos, inválidos y con K

### País, idioma y teléfono
- Estándar: ISO 3166-1 (país), BCP 47 (idioma), E.164 (teléfono) · Estado: adoptado (2026-09-29)
- Cuándo se exige: cuando aparece el campo
- Descartado: texto libre
- Implementación: el idioma de la organización es `regional.locale` en la configuración (módulo de configuración del kit compartido), un BCP 47 validado contra `Intl` con la función de validación del módulo de formato del kit; país y teléfono, por definir con el primer campo
- Verificación: validación del formulario y test del valor guardado

### Calendario
- Estándar: iCalendar (RFC 5545) · Estado: adoptado (2026-09-29)
- Cuándo se exige: al sincronizar calendarios con portales (Hospitality Lite)
- Descartado: —
- Implementación: por definir
- Verificación: test de ida y vuelta de un calendario exportado e importado
