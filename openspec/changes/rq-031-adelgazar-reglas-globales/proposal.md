Tipo: metodología o contenido

# Proposal

## Why

RQ-031 (#23). Las reglas globales (`METODO.md` y `CLAUDE.md`, 26 KB) se cargan enteras en cada sesión, incluidas partes que solo sirven a veces, y dejan poco margen bajo los 32 KiB que lee Codex. El motivo es foco y margen, no costo (RQ-005).

## What Changes

- La tabla de tipos de change y las reglas de DEV pasan de `global/METODO.md` a `standards/method-change-types.md`. En el método quedan los nombres de los tipos, cómo se declaran, el valor por defecto y cuándo leer el archivo.
- El procedimiento del modo orquestador pasa a `standards/method-orchestration.md`. En el método quedan cuándo usar el modo y todas las reglas de los encargos, las de cuatro viñetas fundidas en una.
- `global/CLAUDE.md` ya no repite la definición de qué hallazgos se delegan. El idioma y los valores de merge y de modelos se conservan.
- El punto 3 de la «Definición de terminado» no se toca (ver `design.md`).
- Ninguna regla se borra ni cambia de sentido.

## Capabilities

### New Capabilities

- `conditional-method`: partes del método que se leen solo cuando aplica su condición, y lo que nunca sale de las reglas que siempre se cargan.

### Modified Capabilities

- `shareable-method`: una regla puede estar en un anexo del método.
- `change-types`: la tabla de tipos vive en un archivo de lectura condicional y no en `global/METODO.md`.

## Impact

- Archivos: `global/METODO.md`, `global/CLAUDE.md`, dos archivos nuevos en `standards/`, `standards/README.md`, `src/content.test.ts`, las referencias a «Change types» en skills y plantillas, y `README.md` si las describe.
- Instalador: sin cambios de código; `standards/` ya se instala en los dos perfiles.
- Necesidades: reglas y skills para agentes de código (`standards/integrations.md`) y seguridad de agentes (`standards/security.md`). Toca reglas, así que lleva revisión de seguridad.
