## Context

`/revisar-cambio` (`skills/revisar-cambio/SKILL.md`) agrega una sección por corrida a `review.md` y no fija rondas. Lo observado en lo archivado (secciones y alcance declarado):

| Change | Secciones | Alcance de las rondas 2 en adelante |
|---|---|---|
| RQ-063 | 6 | solo lo corregido; la segunda halló un Alto en las correcciones |
| RQ-064 | 6 | solo lo corregido |
| RQ-071 | 9 | solo lo corregido; Medios de la misma clase hasta la sexta |
| RQ-068 | 6 | el rango completo |

## Goals / Non-Goals

**Goals:** decir qué mira una ronda nueva, dar una regla para parar y no bloquear por lo previo.

**Non-Goals:** un segundo revisor de código, paneles de modelos, exigir que cada hallazgo se demuestre ejecutando.

## Decisions

- **El texto va en `plantilla-review.md`**, que ya leen las dos lentes y la sesión, con un puntero en `SKILL.md`: esta tenía 14.331 de sus 14.336 bytes y el tope es un control que no se sube. Para el puntero se acortó la frase inicial de «Profundidad de la revisión» sin cambiar lo que dice. `METODO.md` no crece.
- **La clase la juzga el revisor** y la marca en la fila («repite S3»). No hay forma mecánica de decidirlo.
- **Parar en la primera repetición Media o superior desde la segunda ronda** (decidió el dueño: «+aplcia» a la opción 1, 2026-12-27), no tras N rondas: un número fijo cortaría hallazgos distintos y reales (RQ-063).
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
- Cada ronda lee el rango completo → cuesta más tokens; lo que acorta las rondas es la regla de parada.
- «Misma clase» es un juicio → se muestra al dueño, que decide seguir.

## Decisiones del agente

Modo sin pausas activado por el dueño («si. modo sin pausa», 2026-12-27). Propuse, y quedan sujetas a la aprobación de la propuesta: qué correcciones traen ronda, parar en la primera repetición y ejecutar sin crear archivos.

Propuesta aprobada por el dueño («si», 2026-12-27).

Modo sin pausas:
Aprobación: «si. modo sin pausa», 2026-12-27, sesión f361b925-ad6b-4b88-9337-986a8076707a, mensaje 10645ea7-b9c8-499f-aeb9-db3ac720c849

Propuesta, con la lista de lo que se debilita:
Aprobación: «si», 2026-12-27, sesión f361b925-ad6b-4b88-9337-986a8076707a, mensaje dbb6bc86-2897-4798-92d4-df3b4de24dd1

Parar desde Medio (opción 1):
Aprobación: «+aplcia», 2026-12-27, sesión f361b925-ad6b-4b88-9337-986a8076707a, mensaje 84ac6088-1309-49ab-90db-f9fbda4f2532

## Comparación con lo archivado (tarea 1.2)

Ronda = código más seguridad. Si en la ronda 2 el dueño detuviera las correcciones, esto no se habría hallado:

| Change | ¿Habría preguntado en la ronda 2? | No se habría hallado |
|---|---|---|
| RQ-063 | sí (C8 Alta, S9 Media) | 1 Medio y 2 Bajos |
| RQ-064 | sí (S7 Media) | 1 Bajo y 1 Info |
| RQ-068 | sí, por un Info (C7) | 1 Info y 1 Info de seguridad de la ronda 3, una de ellas una regresión de una corrección |
| RQ-071 | sí (S8 y S9 Medias) | 7 Medios (S12, S13, S16 a S19 y S21) y 7 menores |

No se habría perdido ningún Alto. Acotar el alcance no pierde nada de la ronda 2; la pérdida depende de que el dueño elija no seguir. Como hay Medios, vuelve al dueño antes de escribir el texto.


Decisiones del dueño sobre la revisión (recomendaciones A, B y C e issue del criterio repetido):
Aprobación: «si aplica», 2026-12-27, sesión f361b925-ad6b-4b88-9337-986a8076707a, mensaje 8b4e1738-5ce8-42c3-a35d-b1fc6faf78dd

La ronda nueva ya no se acota (cambio sobre la propuesta aprobada). La segunda ronda halló un Medio (S7) de la misma clase que S1: acotar supone que lo anterior ya lo revisó alguien independiente. El dueño eligió cambiar el enfoque: rango completo con foco en las correcciones. Las comparaciones de arriba sobre acotar quedan como historia.
Aprobación: «si aplica 1», 2026-12-27, sesión f361b925-ad6b-4b88-9337-986a8076707a, mensaje 5c6978fb-e073-4c33-b489-dc8a481b6899

Ratificación de las correcciones de S8, S9, S10 y S11, aplicadas por error sin el dueño (el modo sin pausas ya no estaba activo):
Aprobación: «si», 2026-12-27, sesión f361b925-ad6b-4b88-9337-986a8076707a, mensaje c864b939-0e31-409a-8a72-22b8fc0b3046
