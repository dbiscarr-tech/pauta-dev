# Proposal

Tipo: metodología o contenido

## Why

RQ-060 (#98). `skills/revisar-cambio/SKILL.md` pesa 21 530 bytes (unos 7 400 tokens) y, tras compactar, Claude Code conserva solo los primeros 5 000 tokens de cada skill: el final, donde están las reglas de cierre, se perdería (inferido; no se ha visto una revisión que fallara por esto). Además, la sesión carga los criterios que solo usan los subagentes de cada lente.

## What Changes

- `SKILL.md` queda con la independencia, las reglas, las reglas de cierre (suben junto a las reglas), la tabla de riesgo, el lanzamiento y la consolidación de las lentes y los pasos, en 14 KB o menos.
- Tres anexos en la carpeta de la skill: `criterios-codigo.md` (paso 2), `criterios-seguridad.md` (paso 3) y `plantilla-review.md` (plantilla y severidades del paso 4).
- Cada lente lee su anexo desde la carpeta de la skill cargada, nunca desde el repositorio revisado; si no puede leerlo, no revisa de memoria: lo informa y la revisión queda sin cerrar.
- La lista de cuándo va la revisión de seguridad queda solo en la tabla de riesgo, y la `description` deja de repetirla (hoy no coincide con la tabla).
- Ninguna otra regla cambia de sentido: cambia dónde está.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `change-review`: se agrega cómo se reparte la skill entre el archivo principal y los anexos, y qué pasa si un anexo no se puede leer.

## Impact

- `skills/revisar-cambio/`, `src/content.test.ts`.
- Necesidades: entrega (contenido del paquete) y seguridad (es una skill que lee texto de terceros: lleva revisión de seguridad).
- `ia_dev setup` copia la carpeta entera de cada skill: los anexos se instalan sin cambios de código.
