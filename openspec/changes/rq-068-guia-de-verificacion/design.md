# Design

## Context

`global/METODO.md` pesa 16.294 bytes de un máximo de 16.384 (`src/content.test.ts`). El punto 4 ya fija qué se prueba, la base aislada y detener solo lo propio.

## Goals / Non-Goals

**Goals:** que la segunda sesión que prueba una app no deduzca de nuevo cómo levantarla y limpiarla, en cualquier agente.

**Non-Goals:** recorridos por función, skill generadora, pruebas E2E en el CI y escribir las guías de los proyectos existentes.

## Decisions

- **Un archivo en `docs/`, no una sección de `AGENTS.md` ni una skill del proyecto.** `AGENTS.md` se carga en cada sesión y la guía solo sirve al probar. Una skill vive en la carpeta de un agente; un archivo lo leen todos. Las reglas del proyecto llevan una línea que lo nombra.
- **Nombre `docs/probar-la-app.md`**, para no confundirlo con `docs/verificacion.md`, que guarda lo pendiente fuera de DEV.
- **La escribe el agente al primer uso**, sin skill ni paso nuevo en `/nuevo-proyecto`: al crear el proyecto no hay app que levantar.
- **Anexo propio `standards/method-app-check.md`.** `method-change-types.md` solo se lee en proyectos que no son app web. El núcleo cambia la última frase del punto 4 (+45 bytes) y sigue nombrando la base aislada, que no es la de desarrollo, y no usar `pkill`.

## Arquitectura

No toca `src/` fuera de los tests de contenido. El instalador ya copia `standards/`.

## Estándares

- Integraciones (reglas y skills para agentes): el anexo va en inglés, como los demás `method-*`, y sin datos personales.
- Seguridad («Agentes de código»): la guía es un archivo del repositorio con comandos. No da permisos ni relaja reglas, y el hook y sus confirmaciones siguen igual.

## Risks / Trade-offs

- **La guía queda vieja** → la actualiza el change que cambia cómo se prueba; si un paso falla, se ve al seguirla.
- **Un cambio a la guía cambia comandos que otra sesión ejecutará.** Se revisa en la revisión de código y, por sí solo, no exige la de seguridad; el anexo lo declara. Exigirla cubre más, al costo de una revisión con el modelo mayor cada vez que cambie cómo se levanta la app. **Decidido por el dueño** al aprobar la propuesta, respondiendo a la pregunta con «no» en la revisión de seguridad de la guía. Aprobación: «si apruebo», 2026-12-27, sesión 8693fa9e-b63f-4da3-8336-3ed87076225c, mensaje 21d2c708-875a-451b-9142-ab43f051bae4.
- **Es una norma de conducta:** ningún control comprueba que la guía exista o se haya ejecutado.
- **No se sabe cuánto ahorra.** La línea base es la de `proposal.md`; se puede repetir después de usarla.
