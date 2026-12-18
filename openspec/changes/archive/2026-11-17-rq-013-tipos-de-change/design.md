## Context

El método (`global/METODO.md`) supone una app web. proyecto-infra lo contradijo en su `CLAUDE.md`; esa divergencia es la señal de que faltan tipos, no de que falte una metodología aparte (decisión del 2026-11-17).

## Goals / Non-Goals

**Goals:** tipos con su gate; quién y dónde verifica; lista y ronda de verificación; estado ⏸.
**Non-Goals:** aceptación por versión en apps; arreglar `medir`; automatizar la lectura del tipo desde código (es convención de texto, como el resto del método).

## Decisions

1. **Una sección en `METODO.md`, no un archivo nuevo.** Es regla de método y el instalador ya la distribuye; la «Definición de terminado» solo remite a ella en 2 (gate), 4 (probado en…) y 5 (OpenSpec).
2. **Tabla de tipos** (gate · probado en · OpenSpec):
   - App web (por defecto): `check` · app corriendo, móvil, base aislada · completo.
   - Infraestructura y configuración: validaciones del proyecto (lint de config, plan o dry-run) · DEV, con marca quién y dónde · completo; `design.md` breve.
   - Biblioteca compartida: `check` y tests de contrato · una app consumidora · completo.
   - Metodología o contenido: `check` (tests de anclas) · `ia_dev setup` y `doctor` en un HOME de prueba · completo.
   - Análisis o decisión: sin código; el entregable es el documento · sin prueba; revisión opcional · ligero (`proposal` y `tasks`, `skip_specs: true`).
   - Trámite: sin código · evidencia en el issue · sin OpenSpec.
3. **Declaración del tipo**: línea `Tipo de proyecto: …` en el `CLAUDE.md` del proyecto; un change puede sobrescribirla con `Tipo: …` en la primera línea de su `proposal.md`. Texto, sin esquema nuevo (KISS).
4. **Marca de verificación** al final de la tarea: `· verifies: owner in DEV`. Solo si no es agente en local.
5. **`docs/verificacion.md`** único con dos secciones: «Pendiente fuera de DEV» y «Ronda de verificación». Una fila nunca se borra; se cierra con fecha y evidencia.
6. **⏸** se agrega a la leyenda de estados; `medir` no se toca (fuera de alcance).

## Arquitectura

No hay código de dominio nuevo: es contenido Markdown. El instalador no cambia; `src/content.test.ts` gana anclas de la sección.

## Estándares

- Entrega: `~/.claude/standards/delivery.md` (gate de calidad y «Definición de terminado»); este change solo parametriza el gate por tipo. Sin otro estándar aplicable.

## Risks / Trade-offs

- Un tipo mal declarado relaja el gate. Mitigación: el default es app web y `/revisar-cambio` comprueba el tipo declarado contra el diff.
- `METODO.md` crece; se mantiene en una tabla y reglas de una línea.

## Open Questions

Ninguna que cambie lo que se construye. Supuestos: nombres de archivo y marca anteriores; ajustables en la aprobación.
