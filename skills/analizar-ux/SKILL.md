---
name: analizar-ux
description: Analiza, sin modificar nada, la experiencia de uso y la carga cognitiva de un change que crea o cambia pantallas (usuario y contexto, tarea y flujo, decisiones y datos por pantalla, heurísticas de Nielsen y criterios cognitivos de WCAG 2.2) y entrega el borrador de la sección «Experiencia de uso» del design.md con una recomendación. No decide ni escribe el design. Usar al escribir esa sección, o cuando el dueño pregunte si una pantalla o un flujo es simple de usar.
argument-hint: '<change o pantalla> (p. ej. "rq-012-reservas", "/reservas/new")'
---

# /analizar-ux

Responde «¿cuánto le cuesta a la persona usar esto?» antes de diseñar o al revisar una pantalla. El estándar es «Experiencia de uso y carga cognitiva» de `~/.claude/standards/ui.md`; esta skill es su paso de análisis.

## Reglas
- **Decide el dueño.** La skill da un borrador y una recomendación; no edita el `design.md`, el código ni el catálogo.
- **Solo con pantallas.** Si el change no crea ni cambia pantallas, se dice y se termina.
- **Proporcional.** Se analiza la tarea del change, no el producto entero. Sin investigación con usuarios ni métricas: conteos de pasos y decisiones.
- **Lo observado, separado de lo supuesto.** Lo que viene del código o de la spec se cita; el usuario y su contexto, si no están escritos, se marcan como supuesto y se le preguntan al dueño.

## Pasos

### 1. Precisar el alcance
Qué change o pantalla, y qué tarea intenta resolver quién. Leer el `proposal.md`, las specs, el `design.md` (sus secciones «Pantallas» y «Estándares») y la sección «Pantallas» de `~/.claude/standards/ui.md`. Si la tarea es ambigua, preguntar antes de seguir.

### 2. Mirar lo que ya existe
Las pantallas vecinas del proyecto (rutas, formularios, mensajes) y los componentes del kit que se reutilizan, para no proponer un patrón nuevo donde hay uno.

### 3. Recorrido cognitivo
Por cada paso de la tarea, desde el camino feliz y luego los errores previsibles:
1. ¿La persona sabe qué hacer?
2. ¿Ve cómo hacerlo?
3. ¿Entiende el resultado y qué sigue?

### 4. Carga por pantalla
Contar las decisiones y los datos que pide o muestra cada pantalla, y proponer qué se oculta, se pre-llena o se difiere (ley de Hick, límite de Miller, divulgación progresiva, reconocer antes que recordar). Revisar las heurísticas de Nielsen que aplican y los criterios de WCAG 2.2 3.3.7 (no pedir dos veces un dato), 3.3.8 (autenticación sin pruebas cognitivas) y 3.2.6 (ayuda en el mismo lugar).

Si el change crea o cambia el menú o las pestañas, aplicar la regla «Navegación» de `ui.md`: clasificar cada página como lugar o vista, decir qué forma se recomienda (menú plano, submenú o pestañas) y por qué, y comparar las dos formas posibles contando los clics de las tareas frecuentes.

### 5. Entregar en el chat
- **Recorrido cognitivo** de la tarea (paso 3), con lo que se encontró en cada paso.
- **Borrador de la sección «Experiencia de uso»**: usuario y contexto, tarea y flujo, carga por pantalla (con su conteo), heurísticas y criterios que aplican, lo descartado y por qué.
- **Recomendación**: los 2 o 3 cambios que más reducen el esfuerzo, o que no hay nada que cambiar.
- **Dudas** que decide el dueño.

### 6. Después de que el dueño decide
La sección va en el `design.md` del change. En la prueba de la app (paso 4 de la «Definición de terminado») se cuentan pasos y decisiones contra ese conteo.
