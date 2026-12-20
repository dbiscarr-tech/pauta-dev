# Design

## Context

`METODO.md` ya limita a 2 la corrección de un hallazgo delegado (punto 3 de la Definición de terminado) y sube de modelo tras un intento fallido de depuración. Ninguna de las dos cubre `check`, el CI ni las pruebas.

## Goals / Non-Goals

**Goals:** una regla corta en `METODO.md`, que llegue a todos los agentes.

**Non-Goals:** un control técnico (hook o contador); cambiar el tope de los hallazgos delegados; limitar tokens o costo.

## Decisions

- **Intento:** cada nueva ejecución del paso tras un fallo, con o sin cambios en el código. El primer fallo no cuenta. Contar las repeticiones sin cambios evita reintentar indefinidamente algo intermitente.
- **Mismo paso:** el mismo comando, job del CI o prueba en la app, aunque cambie el mensaje. Contar por mensaje reiniciaría la cuenta con cada error nuevo.
- **Cuenta:** por tarea; se cierra cuando el paso pasa. El rojo esperado no cuenta. El paso es el comando o job completo (decisión del dueño en la revisión, 2026-12-20).
- **Excepciones:** omitir un control pide la aprobación del dueño; actualizar un test porque cambió lo pedido no es debilitarlo (decisión del dueño, 2026-12-20).
- **Cambio de modelo:** subir a un modelo más capaz no reinicia la cuenta.
- **Subagentes:** el implementador tiene el mismo tope y devuelve el paso; la sesión no abre otra cuenta delegándolo de nuevo.
- **Registro:** los intentos quedan en la evidencia de la tarea en `tasks.md` (sin OpenSpec, en el PR), para que `/clear` no reinicie la cuenta.
- **Ubicación:** viñeta propia en «Workflow», y el caso se agrega a lo que pregunta el modo automático.

## Estándares

Entrega: entrada nueva «Tope de reintentos» en `standards/delivery.md`, criterio propio. Su verificación es el test de anclas. El borrador de #50 proponía además un caso en la evaluación de comportamiento: se deja fuera, porque esa evaluación sigue «en evaluación».

## Arquitectura

Solo contenido; no toca el instalador.

## Risks / Trade-offs

- [Es una norma de conducta: ningún control la impone] → se declara así en la entrada.
- [Tres intentos cortan algo que se habría resuelto en el cuarto] → el dueño puede pedir que siga.
- [`METODO.md` crece] → la viñeta es corta.
