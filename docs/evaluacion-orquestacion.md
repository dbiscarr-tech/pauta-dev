# Evaluación de la orquestación y del implementador (RQ-016)

Estado: **decidido** (Diego, 2026-12-16). Por defecto una sola sesión; modo orquestador solo en changes grandes, y en ese modo implementa Haiku. La regla vigente está en `global/METODO.md` («Orchestrator mode»).

## Pregunta

El modo orquestador era obligatorio desde 3 tareas. ¿Conviene en changes chicos, y puede implementar un modelo más barato que Sonnet?

## Cómo se midió (2026-12-15)

- 3 tareas de código × 3 repeticiones × 6 configuraciones: 54 corridas válidas. Tres corridas truncadas se repitieron.
- Claude Code sin las reglas instaladas, con tests ocultos que el modelo no veía.
- El coordinador hizo unos 6 encargos por corrida, de a uno. Su instrucción era propia del laboratorio, no el texto de `METODO.md`, y pedía encargos autocontenidos: reglas exactas copiadas de la especificación, archivos, casos borde y cómo se sabe que terminó.

## Resultado

Las seis configuraciones aprobaron todos los tests ocultos (231 de 231 cada una).

| Configuración | USD por corrida | Segundos |
| --- | --- | --- |
| Haiku solo | 0,013 | 57 |
| Sonnet solo, esfuerzo medio | 0,119 | 35 |
| Sonnet solo | 0,121 | 35 |
| Sonnet coordina Haiku (**el modo orquestador de hoy**) | 0,237 | 163 |
| Opus coordina Haiku | 0,432 | 167 |
| Sonnet coordina Sonnet (el modo anterior) | 0,475 | 143 |

- Orquestar con Sonnet costaba unas 4 veces más y tardaba unas 4 veces más que Sonnet solo.
- Implementar con Haiku bajó a la mitad el costo de orquestar. **Aun así, sigue siendo el doble que no orquestar, y tarda casi 5 veces más.** El modo orquestador no se usa para ahorrar en changes chicos.
- El costo total de las 54 corridas fue de 12,6 USD, según Claude Code.

## Qué se decidió

| Decisión | Motivo | Medido |
| --- | --- | --- |
| Una sola sesión por defecto | En changes que caben en un contexto, orquestar cuesta y tarda más sin mejorar los tests | Sí, con 6 tareas |
| Orquestador desde 8 tareas, ~150K de contexto o a pedido | Conserva la protección contra el contexto acumulado (RQ-005) | No: el 8 y los changes grandes no se midieron |
| Implementa Haiku; si tras una corrección sigue fallando, Sonnet | Misma calidad en la prueba, a la mitad de costo | Sí, solo en tareas chicas |
| Con 2 tareas subidas, las restantes van con Sonnet | Freno para no pagar dos veces | No |

Haiku solo aprobó todo y fue lo más barato, pero no pasó a ser el modelo de la sesión: las tareas no distinguían calidad, así que no muestra cómo le va decidiendo, leyendo un repositorio grande o sin un encargo detallado.

## Límites

- Todas las corridas aprobaron todo: la prueba **no distingue calidad**.
- No se midieron changes grandes ni sesiones largas.
- Ningún brazo tenía revisor independiente.
- La [guía de costo de Anthropic](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence) informa que subagentes Haiku 5.5 bajo Opus 5.5 bajan el costo por intento un 32 % y el éxito unos 4 puntos, en un benchmark interno suyo.

## Seguimiento en changes reales

| Change | Encargado a Haiku | Resultado |
| --- | --- | --- |
| RQ-017 (2026-12-16) | 6 tareas y 2 correcciones de la revisión | Una tarea necesitó una segunda vuelta porque el encargo omitió un archivo; la sesión corrigió un mensaje en otra. No consta ninguna subida a Sonnet. La revisión dejó hallazgos solo Bajos e Informativos |
| RQ-167 de un proyecto (2026-12-18) | 4 tareas | Ninguna relanzada ni subida; la sesión ajustó un diff |

Son dos changes y no comparan costo contra una sola sesión. El tropiezo de RQ-017 y la forma de los encargos del laboratorio apuntan a lo mismo que fijó RQ-018: el encargo de implementación debe ser autocontenido.

RQ-025 precisó después que las 8 tareas del umbral son las de implementación, sin las de cierre.

## Dónde están los datos

Scripts, respuestas y diffs: repositorio privado `lab-orquestacion`. Decisiones originales: `openspec/changes/archive/2026-12-16-rq-016-orquestacion-segun-tamano/`.
