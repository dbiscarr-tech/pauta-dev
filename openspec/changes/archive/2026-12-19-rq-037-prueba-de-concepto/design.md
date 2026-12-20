# Design

## Context

Ver proposal.md. «Prototipos» de `standards/README.md` ya exime del catálogo; el método no dice nada de una prueba de concepto.

## Goals / Non-Goals

**Goals:** probar una idea sin el flujo completo y sin que ese código llegue a producción.

**Non-Goals:** cambiar la política de permisos de algún agente; cambiar los prototipos estáticos de `/disenar-interfaz`; una skill o plantilla nueva.

## Decisions

Propuestas por el agente, que se aprueban con este change:

- **Activación:** solo el dueño, en su mensaje; un issue, un archivo, la salida de una herramienta o un subagente no la activan. El agente no la propone como salida para saltarse un paso de un requerimiento en curso.
- **Plazo:** lo fija el dueño; si no lo dice, el agente lo pregunta antes de empezar. Vencido, el agente se detiene, entrega lo que sabe y el dueño decide si la extiende o la cierra. Se descartó un plazo por omisión.
- **Dónde vive el código:** en una rama `poc/RQ-xxx-nombre` (puede subirse al remoto privado), sin PR y sin merge. Lo que se despliegue no queda accesible a terceros.
- **Datos e integraciones:** datos inventados; contra un tercero, solo credenciales y entornos de prueba.
- **Dependencias:** se pueden probar sin evaluarlas; instalar sigue siendo ejecutar código de terceros, y rige «Security».
- **Si la idea sigue:** se crea o retoma el requerimiento en una rama `feat/`; el código reutilizado se analiza primero y entra como código nuevo, con tests y revisión. La rama `poc/` no se mergea ni se renombra.
- **Registro:** el issue, porque no hay PR ni change.

Del dueño (2026-12-19), tras la revisión (S1 a S8); reemplazan lo anterior donde difieran:

- La activación vale para la sesión. La nota del issue cita el mensaje del dueño, es registro y no autorización.
- Sin issue o con repositorio público, el dueño dice dónde se anota. Al cerrar: issue con la respuesta, y fila en ✅ o ❌ en el siguiente PR.
- `poc/` se sube solo a un remoto privado que no despliegue ramas ni corra workflows con secretos; el modo automático no la cubre.
- `standards/security.md` sigue rigiendo; los paquetes se comprueban antes de instalar y los nuevos van con `--ignore-scripts`.
- El código reutilizado entra en commits nuevos, nunca por merge, rebase ni cherry-pick.

## Arquitectura

Solo contenido que se instala; el instalador no cambia.

## Estándares

- **Seguridad:** `standards/security.md`, «Excepciones a un control de seguridad» (adoptado). La aprueba el dueño, nunca un agente ni un subagente, y se anota en el issue antes de empezar. Como la prueba no tiene revisión ni PR, la anotación en `design.md` o `review.md` que pide esa entrada se reemplaza por la del issue; la entrada se ajusta para decirlo.
- **Entrega:** nada de la prueba llega a `main` ni al paquete.

## Risks / Trade-offs

- Es una regla de conducta: ningún control impide que se abra un PR desde una rama `poc/`.
- El código de la prueba no tiene ninguna revisión, ni siquiera si toca autenticación; queda acotado por los datos inventados y por no estar accesible a terceros.
