## Why

RQ-077 (#138). `/disenar-interfaz` y `/evaluar-estandares` dan varias opciones; las demás decisiones de un `design.md` no tienen algo equivalente. Antes de crear una skill hay que saber si varios subagentes separados dan opciones más distintas y útiles que una sola sesión.

## What Changes

Primero una prueba con tres decisiones ya tomadas; después, según los criterios fijados en `design.md`:

- si los subagentes separados ganan, una skill que genere las opciones (se diseña y aprueba aparte, en este mismo change);
- si no, una regla corta que pida presentar opciones, sin skill;
- en ningún caso se cambia una decisión ya tomada.

Controles que desaparecen o se debilitan: ninguno.

## Capabilities

### New Capabilities

Ninguna por ahora: si resulta una regla o una skill, su spec se agrega antes de escribirla.

### Modified Capabilities

Ninguna.

## Impact

`docs/evaluacion-opciones-diseno.md`. Necesidades: integraciones (evaluación de comportamiento no determinista). Una regla o skill posterior pide revisión de seguridad. Gasta uso del modelo: unas 36 corridas, estimadas en 8 a 15 USD, con tope de 20.
