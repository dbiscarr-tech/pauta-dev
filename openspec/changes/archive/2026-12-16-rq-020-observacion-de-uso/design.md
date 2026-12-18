## Contexto

«Criterio que se repite» (`/revisar-cambio`) solo mira decisiones sobre hallazgos de `review.md`; los issues `estandar` nacen al diseñar una funcionalidad. Falta la entrada desde el uso.

## Decisiones

- **Un párrafo en `METODO.md`, sin skill nueva** (KISS). Clasificación:

| Caso | Qué se hace |
|---|---|
| Había un criterio y no se cumplió | Se corrigen la app y sus tests; si falló una regla, skill o estándar, se propone como issue en su repositorio (con aprobación), sin editarlo |
| No había criterio | Se corrige y se propone la regla (issue `estandar`, con aprobación) |
| Gusto propio de la app | Se anota en su `docs/decisiones.md` |

- **Cierre:** el requerimiento cita la frase original; la prueba en la app muestra con captura cómo quedó, y el dueño lo confirma al hacer el merge.
- **Contraste:** 4,5:1 el texto (WCAG 1.4.3); 3:1 la marca de la página actual (1.4.11).

## Estándares

WCAG 2.2 AA (`standards/ui.md`), ya adoptado.

## Decisiones del dueño

- **D1 (aprobada el 2026-12-16):** una pantalla sirve a una sola tarea: se separa en pestañas si son vistas de la misma cosa, en una vista de edición si es editar, o en otro lugar del menú si es otra tarea. Un documento que se lee e imprime entero queda junto, con índice y sin controles de edición o emisión dentro (precisión aprobada el 2026-12-16). Sin número de alturas de ventana: el largo es síntoma, no criterio.
