## Why

RQ-076 (#137). En las sesiones largas, 121 de 174 pasan de 150 mil tokens y lo delegado es cerca del 2 % del contexto. Leer, buscar y ejecutar comandos ocupan cerca de un tercio del pico, y el 5 % de los resultados de herramientas suma el 44 % de su volumen (`docs/evaluacion-contexto.md`). Las reglas dicen cómo delegar, pero no cuándo conviene explorar con un subagente.

## What Changes

Primero una prueba y después, solo si pasa los criterios fijados en `design.md`, una regla:

- Delegar a un subagente de solo lectura la exploración que se espera que tome 5 o más pasos de lectura, cuando la sesión solo necesita la conclusión.
- El subagente devuelve la conclusión, las referencias `archivo:línea` y los fragmentos exactos que la sesión va a usar, para que no vuelva a leer lo mismo.
- En la sesión, acotar la salida de un comando que se espera grande (filtrar, contar o limitar) en vez de imprimirla entera.
- El umbral del modo orquestador (8 tareas o ~150 mil) no cambia.

Si la prueba no pasa, no se agrega regla: queda el informe.

Controles que desaparecen o se debilitan: ninguno. `global/METODO.md` está en su tope de 16.384 bytes: para que quepa la frase hay que abreviar otra redacción sin cambiar lo que exige; la revisión compara cada frase tocada.

## Capabilities

### New Capabilities

- `context-delegation`: cuándo se delega la exploración y qué devuelve el subagente.

### Modified Capabilities

Ninguna.

## Impact

`docs/evaluacion-contexto.md`; si la prueba pasa, `global/METODO.md`, `standards/method-delegation.md`, `src/content.test.ts` y `standards/security.md` si aplica. Necesidades: integraciones (reglas para agentes y evaluación de comportamiento) y seguridad (una regla que lanza subagentes pide revisión de seguridad). Sin app, datos ni dependencias. Gasta uso del modelo: unas 18 corridas, estimadas en 5 a 10 USD, con tope de 15.
