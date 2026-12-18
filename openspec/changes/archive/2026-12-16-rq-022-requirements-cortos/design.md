## Context

El validador avisa de requirements de más de 500 caracteres (INFO, no bloquea). Tres superan los 1000 y reúnen reglas distintas en un párrafo. El texto de las reglas ya está aprobado: este change solo lo reparte.

## Goals / Non-Goals

**Goals:** requirements de una sola regla y ≤ 500 caracteres en los 3 casos; la regla de redacción escrita donde se crean specs; el alcance del avance breve sin ambigüedad.

**Non-Goals:** cambiar el contenido de las reglas; partir los otros 11 requirements; medir mensajes.

## Decisions

- **D1. Reparto sin cambiar sentido.** Cada frase se mueve íntegra; el validador exige que un requirement MODIFIED conserve todos sus escenarios, así que el delta quita el original (`REMOVED`, con su migración) y agrega los nuevos; el primero de cada grupo se renombra.
  - «Encargo a subagentes» (antes «Delegación a subagentes»: el encargo) · «Roles de los subagentes» (investiga, revisa, implementa; salió aparte porque juntos pasaban de 500 caracteres) · «Avisos y plazo de los subagentes» (avance breve, plazo vencido) · «Integración y paralelismo de subagentes» (integrar de a una, paralelo, un nivel).
  - «Cuándo usar el modo orquestador» (antes «Uso del modo orquestador»: cuándo, decir el modo) · «Implementación en modo orquestador» (coordinar, subagente barato, decisión que no es suya) · «Subida de modelo en modo orquestador» · «Verificación de las tareas en modo orquestador» (check y diff, decisiones escritas antes de limpiar).
  - «Criterios de calidad percibida» (antes «Calidad percibida de las pantallas»: criterios de reutilización, acción, estados, textos, coherencia) · «Visibilidad y una sola tarea por pantalla» · «Evidencia de la calidad percibida».
- **D2. Escenarios con su regla.** Cada escenario va bajo el requirement cuya regla ejerce; ninguno se pierde ni se duplica.
- **D3. Avance breve:** la viñeta de `METODO.md` y el requirement dicen que cubre los avisos de subagentes y el cierre de tarea, y que no acorta informes ni revisiones.
- **D4. Regla de redacción en `rules.specs`**, en el repositorio y en la plantilla, una línea igual en ambos.

## Arquitectura

No aplica: no hay código de aplicación.

## Estándares

- **Entrega, reglas para agentes** (`~/.claude/standards/integrations.md`): la aclaración va en `METODO.md`, con test de ancla en `src/content.test.ts`.
- No hay entrada del catálogo sobre la longitud de las specs; la guía es el umbral del propio validador.

## Risks / Trade-offs

- Partir puede perder un escenario: se comprueba contando requirements, escenarios y frases antes y después.
