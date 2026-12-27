## Context

`/revisar-cambio` (`skills/revisar-cambio/SKILL.md`) agrega una sección por corrida a `review.md` y no fija rondas. Lo observado en lo archivado (secciones y alcance declarado):

| Change | Secciones | Alcance de las rondas 2 en adelante |
|---|---|---|
| RQ-063 | 6 | solo lo corregido; la segunda halló un Alto en las correcciones |
| RQ-064 | 6 | solo lo corregido |
| RQ-071 | 9 | solo lo corregido; Medios de la misma clase hasta la sexta |
| RQ-068 | 6 | el rango completo |

## Goals / Non-Goals

**Goals:** escribir la práctica de acotar, dar una regla para parar y no bloquear por lo previo.

**Non-Goals:** un segundo revisor de código, paneles de modelos, exigir que cada hallazgo se demuestre ejecutando.

## Decisions

- **El texto va en `SKILL.md`**, en una sección «Rondas» y en «Reglas», que es lo que el encargo ya pasa a cada lente. `METODO.md` no crece.
- **La clase la juzga el revisor** y la marca en la fila («repite S3»). No hay forma mecánica de decidirlo.
- **Parar en la primera repetición desde la segunda ronda**, no tras N rondas: un número fijo cortaría hallazgos distintos y reales (RQ-063).
- **Ejecutar sin crear archivos** (`node -e`, la entrada estándar o los tests existentes): así `pauta-revisor` sigue siendo de solo lectura y su definición no cambia. Descartado: un script temporal, que contradice «do not create files».
- **Previos fuera de la tabla:** `src/review-raw.test.ts` compara las filas C y S con el informe crudo y no cambia.

## Arquitectura

No hay código de app: texto de una skill y sus anclas en `src/content.test.ts`.

## Estándares

- Integraciones, «Reglas y skills para agentes de código»: se mantiene el formato; lo verifica `src/content.test.ts`.
- Integraciones, «Evaluación de comportamiento no determinista»: casos con umbral fijado antes, con y sin el texto.
- Seguridad, «Agentes de código»: ejecutar código del diff amplía lo que hace el revisor. Límite: «sin red ni credenciales» es norma de conducta, no un control técnico; la shell del revisor las conserva.

## Risks / Trade-offs

- El revisor ejecuta código del diff → solo cambios del dueño o sus agentes, que quien implementa ya ejecuta en `check`.
- Una ronda acotada no ve lo que la primera no vio → aceptado; puede leer alrededor.
- «Misma clase» es un juicio → se muestra al dueño, que decide seguir.

## Decisiones del agente

Modo sin pausas activado por el dueño («si. modo sin pausa», 2026-12-27). Propuse, y quedan sujetas a la aprobación de la propuesta: qué correcciones traen ronda, parar en la primera repetición y ejecutar sin crear archivos.
