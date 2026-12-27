## Why

RQ-076 (#137). En las sesiones largas, 121 de 174 pasan de 150 mil tokens y lo delegado es cerca del 2 % del contexto. Leer, buscar y ejecutar comandos ocupan cerca de un tercio del pico, y el 5 % de los resultados de herramientas suma el 44 % de su volumen (`docs/evaluacion-contexto.md`). Las reglas dicen cómo delegar, pero no cuándo conviene explorar con un subagente.

## What Changes

- `global/METODO.md` pide acotar la salida de un comando que se espera grande (filtrar, contar o limitar), conservando su código de salida y sin recortar lo que lee un control o una revisión (S1 de la revisión).
- La frase de delegar la exploración se probó y **se descarta**: ninguna de las 9 corridas con la regla delegó (se pedían 6). El umbral del modo orquestador no cambia.
- Decisión del dueño (2026-12-27): agregar solo la frase de acotar salidas, aunque no se probó por separado.

Controles que desaparecen o se debilitan: ninguno. Para que la frase quepa en los 16.384 bytes de `METODO.md` se quitan tres textos descriptivos, sin cambiar lo que se exige: «(how to write it, deadlines, notices and parallel work)», «(other method annexes are named where they apply)» y el motivo «so any agent can resume the change from the repository».

## Capabilities

### New Capabilities

- `bounded-output`: cómo se imprime la salida grande de un comando.

### Modified Capabilities

Ninguna.

## Impact

`global/METODO.md`, `src/content.test.ts` y `docs/evaluacion-contexto.md`. Necesidades: integraciones (reglas para agentes) y seguridad (cambia una regla global). Sin app, datos ni dependencias.
