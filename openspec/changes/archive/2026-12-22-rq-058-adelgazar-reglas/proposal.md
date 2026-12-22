# Proposal

Tipo: metodología o contenido

## Why

RQ-058 (#89). Las reglas que se cargan en cada sesión pesan 28 310 bytes (`global/METODO.md` 25 324 y `global/CLAUDE.md` 2 986); con la plantilla de `AGENTS.md` de un proyecto nuevo (4 202) quedan 256 bytes bajo los 32 KiB que lee Codex, y lo que sobra se trunca sin aviso (hallazgo M5 de `docs/auditoria-ia-2026-12-21.md`).

## What Changes

- `global/METODO.md` baja a 16 KB o menos: Defaults, el flujo, la Definición de terminado, Security y el índice «Before X, read Y».
- Cuatro anexos nuevos en `standards/`, cada uno con su condición de lectura en el núcleo:
  - `method-delegation.md`: definiciones de subagentes y cómo se escribe un encargo;
  - `method-proof-of-concept.md`: la prueba de concepto;
  - `method-session.md`: modelo, contexto, una acción por comando y el detalle de qué se pregunta;
  - `method-feedback.md`: observación de uso y criterio repetido.
- Los límites de seguridad se quedan en el núcleo, en una frase cada uno (ver `design.md`).
- Lo que un modelo actual ya hace solo («Principles», «Before changing code») se reduce a una o dos líneas.
- El test de tamaño mide también con el `AGENTS.md` de este repositorio y deja 4 KB de margen.
- Ninguna regla cambia de sentido: cambia dónde está y cuán larga es.

Decisión de Diego (2026-12-21): abrir las mejoras de la auditoría en orden de costo; esta va al final.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `conditional-method`: las reglas de delegación dejan de estar completas en `METODO.md` (quedan sus límites) y se fija el tamaño máximo del núcleo.
- `project-rules`: el límite de Codex se cumple con 4 KB de margen.

## Impact

- `global/METODO.md`, `standards/method-*.md`, `standards/README.md`, `src/content.test.ts`, `README.md`.
- Necesidades: entrega (contenido del paquete) y seguridad (reglas de agentes: lleva revisión de seguridad).
- `ia_dev setup` instala los anexos sin cambios de código en los perfiles que ya traen `standards/`.
