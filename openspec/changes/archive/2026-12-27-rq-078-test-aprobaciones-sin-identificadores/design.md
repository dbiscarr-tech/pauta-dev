# Design

## Context

El formato del registro lo fija `standards/method-unattended.md` (RQ-056). `verificar-aprobacion.mjs` contrasta un registro con la transcripción, pero nada avisa de una anotación que ni siquiera tiene identificadores. `src/review-raw.test.ts` ya recorre los `review.md` de los changes con un umbral de archivados: se copia ese patrón.

## Goals / Non-Goals

**Goals:** que las dos anotaciones incompletas ya ocurridas fallen tal como estaban antes de corregirse.

**Non-Goals:** comprobar que los identificadores existan o que el mensaje apruebe (lo hace el script en la revisión de seguridad; en CI no hay transcripciones); mirar `proposal.md`, `tasks.md` o descripciones de PR; llevar el test a otros proyectos.

## Decisions

- **Un test en `src/approval-records.test.ts`** con la función de detección y sus casos en el mismo archivo, como `review-raw.test.ts`. Descartado: ampliar `verificar-aprobacion.mjs`, que se instala en el dueño de cada máquina y no corre en CI.
- **Detectar la mención en prosa, no solo las líneas `Aprobación:`**: en los dos casos pasados la anotación incompleta no usaba ese prefijo. Exigir solo el prefijo no habría fallado con ninguno.
- **Excluir las filas de tabla**: en los `review.md` archivados los hallazgos citan frases y fechas y darían decenas de falsos positivos.
- **Archivados hasta RQ-075 exentos por número**, como `LAST_RQ_WITHOUT_RAW`. Se fija en 75 y no en 77 porque RQ-076 y RQ-077 aún no se hacen.

## Arquitectura

Solo un test; no toca `src/domain/`.

## Estándares

- Seguridad, «Excepciones a un control de seguridad»: se aplica; el test refuerza su registro.
- Seguridad, «Controles de seguridad parciales»: se declaran los límites en la entrada.

## Risks / Trade-offs

- Heurística: una aprobación anotada sin comillas, sin fecha, sin la palabra «dueño», partida en varias líneas o dentro de una tabla no se detecta.
- Una cita corta repetida («si») queda cubierta por el registro de otro «si» del mismo archivo.
- Identificadores inventados con forma válida pasan; los contrasta el script.
- Un texto en prosa que hable de aprobaciones con cita y fecha sin serlo hará fallar el test; se reescribe o se registra, no se relaja el test sin aprobación.

## Decisiones del agente

Modo sin pausas activado por el dueño. Decidido sin preguntar: tomar RQ-078 entre los pendientes.

Aprobación: «continua modo sin pausa», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 542d1f6b-2f30-48fe-9f12-ccf85723cf1c

## Aprobación de la propuesta

Propuesta aprobada por el dueño («apruebp»): archivados hasta RQ-075 exentos, test solo en este repositorio, cambio en la «Verificación» de la entrada del catálogo y límites de la heurística.

Aprobación: «apruebp», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 20d8dc75-e592-4db8-8a19-259a01cccda5

## Decisión sobre C1

El dueño decidió ampliar las palabras que delatan una mención con aprueb, autoriz y ratific (revisión de código, C1).

Aprobación: «si amplia la lista», 2026-12-27, sesión f7f4a67b-1f57-426a-9589-b8b73ac298a4, mensaje 57a3494d-08ee-480c-b6a1-ce360e5925ae
