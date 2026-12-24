Tipo: análisis o decisión

# Proposal

## Why

RQ-059 (#96): RQ-058 movió reglas a los anexos `method-*.md` para mejorar la velocidad, y falta saber si redujo el contexto y si algún anexo dejó de leerse.

## What Changes

- `docs/evaluacion-comportamiento.md` suma la medición del 2026-12-24 (23 sesiones iniciadas desde la instalación, 1.811 turnos) contra la línea base:
  - primer turno (mediana): de 50.404 a 48.253;
  - contexto medio por turno: de 173 k a 175 k;
  - turnos sobre 150 k: de 54 % a 58 %;
  - `method-delegation.md`: no se leyó en 14 de 18 sesiones que lanzaron un subagente;
  - `method-session.md`: no se leyó en 7 de 19 sesiones con commit, push o escritura con `gh`.
- La nota lleva el script y sus límites: trabajos distintos en cada ventana, contexto como indicador indirecto de la velocidad, y lectura detectada por el nombre del anexo en `Read` o `Bash`.
- Se abre un requerimiento nuevo (fila e issue) para la lectura omitida de los anexos. Este change no cambia reglas ni skills.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna (`skip_specs: true`).

## Impact

Solo documentación: `docs/evaluacion-comportamiento.md` y `docs/REQUIREMENTS.md`. No toca API, datos, identidad, seguridad, observabilidad, integraciones, interfaz ni entrega.
