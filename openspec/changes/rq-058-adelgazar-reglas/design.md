# Design

## Context

Ver `proposal.md`. Los anexos ya existen (`method-change-types`, `method-orchestration`, `method-unattended`), los instala todo perfil con `estandares: true` y `src/content.test.ts` comprueba por frases («anclas») que cada regla siga en su archivo.

## Goals / Non-Goals

**Goals:** `METODO.md` ≤ 16 384 bytes; ninguna regla perdida ni cambiada de sentido; cada anexo con una condición que el agente reconoce sin haberlo leído.

**Non-Goals:** cambiar reglas, resolver otros hallazgos de la auditoría, tocar `global/CLAUDE.md`, el hook o las skills (salvo rutas que apunten a texto movido).

## Decisions

- **Tope subido de 15 a 16 KB** tras la revisión: las correcciones S1 a S4 no cabían sin volver a comprimir reglas. Decisión del dueño, 2026-12-22: «si», en respuesta a «¿Apruebas corregir S1 a S4 y subir el tope del núcleo a 16 KB?».
- **El tope es para `METODO.md`**, no para su suma con `global/CLAUDE.md`: la recomendación M5 enumera solo secciones de `METODO.md`, y `CLAUDE.md` es personal y corto.
- **Límite en el núcleo, procedimiento en el anexo.** Quedan cargados: herramientas por rol, un solo nivel de subagentes, la definición del proyecto que suplanta a la instalada no se usa; quién activa una prueba de concepto y que su rama no se mergea; nunca imprimir secretos, leer producción se pregunta. La auditoría pedía mover «el detalle de la delegación»; la spec `conditional-method` exigía los encargos enteros en el núcleo, por eso se modifica.
- **Cuatro anexos por momento de lectura** (antes de delegar, al pedirse una prueba, al trabajar la sesión, ante una observación o al cerrar una revisión). Uno solo se descartó: cualquier condición obligaría a leerlo entero.
- **`method-session.md` es el anexo de menor garantía**: su condición («antes del primer commit o push de la sesión») se cumple casi siempre. El ahorro ahí es solo para sesiones de lectura. «Una acción por comando» queda en una línea en el núcleo porque el hook depende de ella.
- **La comprobación de autocompact** queda en una línea en el núcleo: moverla obligaría a leer un anexo al empezar cada sesión.
- **Margen de 4 KB** contra el `AGENTS.md` de este repositorio y la plantilla. No se miden otros proyectos: el test no puede leerlos.
- **Las anclas de los tests se mueven con su regla**, sin borrar ninguna frase de control. Cuando una frase se reescribe más corta, el ancla cambia; la revisión de código compara regla por regla contra `main`. Esta propuesta aprobada es el cambio de requisito que permite cambiar esas expectativas.

## Risks / Trade-offs

- [Un anexo no se lee] → condición concreta en el índice, límites en el núcleo y «si no se puede leer, no se hace».
- [Se pierde una regla al resumir] → tabla `inventario.md` en el change: cada regla de `main` y dónde quedó; la revisión la comprueba.
- [No se sabe si mejora la velocidad] → se anota la línea base ahora y la medición de después es un requerimiento aparte, como RQ-047 lo fue de RQ-046.
- [El tope no alcanza sin perder sentido] → el agente se detiene y lo dice con las cifras; no sube el tope por su cuenta.

## Arquitectura

Solo contenido y un test; el dominio del instalador no cambia.

## Estándares

- Entrega: sin dependencias nuevas.
- Seguridad / «Agentes de código» (`standards/security.md`): revisión de seguridad del punto 3.
- Integraciones / «Reglas y skills para agentes de código» (`standards/integrations.md`): se verifica con los tests de contenido.

## Migration Plan

Tras el merge, `ia_dev setup` en las tres carpetas de configuración. Para volver atrás, revertir el PR e instalar de nuevo.
