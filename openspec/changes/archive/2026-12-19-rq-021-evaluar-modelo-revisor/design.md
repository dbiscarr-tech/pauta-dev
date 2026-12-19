# Cómo continuar el estudio

Pausado por Diego (2026-12-16) después del ensayo. Lo medido está en `docs/evaluacion-revisor.md`; aquí va lo necesario para retomarlo sin la sesión original. La pregunta y la regla de decisión están en `proposal.md`: no se cambian después de ver resultados.

## Antes de correr

Diego aprueba el gasto (unos 50 USD estimados con el costo medio del ensayo, unas 135 revisiones) y se comprueba que los tres modelos sigan vigentes. Si cambió la versión de alguno, se repite primero el ensayo.

## Casos

Los rangos están en el `review.md` de cada change archivado («sobre `base...commit`»). Si la base dice `main`, es el `merge-base` con `main` de antes de mergear ese change.

- **Con hallazgos (12):** RQ-001, 002, 003, 006, 007, 009, 010, 011, 013, 015, 017 y 020. Cambiar uno solo si no se puede reconstruir, y anotarlo.
- **Sin defectos (3):** por elegir al retomar entre rangos ya corregidos (cabeza posterior a las correcciones) cuya última revisión no dejó nada pendiente.
- **Commits fuera de `main`:** etiquetas `lab/rq-021-rq-001` y `lab/rq-021-rq-002`.
- **Referencia:** se excluyen los hallazgos que no se pueden encontrar desde la copia (ramas, datos de otros proyectos), y se listan antes de correr.

## Arnés

`ensayo.py` es el script del ensayo, como referencia: corre desde `~/Proyectos/lab-orquestacion` (usa rutas relativas a esa carpeta) y solo tiene los 2 casos. Para el estudio completo:

1. El revisor puede ejecutar código (`node -e`, correr el script revisado) en una copia aislada **sin credenciales**: contenedor o usuario aparte. El mecanismo se elige al retomar.
2. El nivel de esfuerzo se fija y se anota en cada corrida.
3. La skill se lee de un commit fijo (`git show <commit>:skills/revisar-cambio/SKILL.md`), no del directorio de trabajo: en el ensayo otra sesión cambió de rama mientras corría (la skill resultó igual).
4. Se mantiene: sin la línea `model:`, sin subagentes, clon sin historia posterior ni remoto, y se comprueba `modelUsage`.

## Juicio

- Se juntan los hallazgos de cada caso sin autor, costo ni tiempo a la vista.
- Cada uno se confirma con un test o un escenario ejecutado. El juez no usa solo un modelo de los medidos; los dudosos los decide Diego.
- Por modelo: Altos y Medios confirmados sobre el total confirmado (la unión), precisión, clasificación «delegable / espera al dueño», diferencia entre repeticiones, costo y tiempo.

## Cierre

Resultados en `docs/evaluacion-revisor.md` y decisión de Diego. Cambiar `skills/revisar-cambio/SKILL.md` es otro change.

## Dónde se corre

El estudio usa commits, rangos y etiquetas del historial de `ia_dev`: se retoma sobre un clon de ese repositorio (privado), no sobre `pauta-dev`, que nace con un solo commit.

## Retomado (2026-12-18)

Diego aprobó el estudio completo y su gasto. Condiciones fijadas antes de correr:

- **Aislamiento:** sandbox de Claude Code (no un contenedor, que obligaría a meter el token dentro). Comprobado: dentro fallan el Llavero, `gh auth token`, `~/.ssh`, las transcripciones, el repositorio original y la red externa; fuera responden.
- **Esfuerzo:** `medium`. **Skill:** la de `pauta-dev` en `6b40ac5`, sin su línea `model:`. **Tope:** 3 USD por revisión y 55 USD en total.
- **Casos:** los 12 con hallazgos de la lista de arriba. Sin defectos: las puntas ya corregidas de RQ-005 (`9f2d9be...b20c610`), RQ-014 (`7e73b5b...ab862ab`) y RQ-022 (`dad2900...257f4f1`). De cada copia se borra el `review.md` del change revisado.
- **Referencia excluida** (no se puede encontrar desde la copia): RQ-002 C3, RQ-007 C1, RQ-020 C1 y C2.
- **Límites conocidos:** en los tres casos sin defectos, los mensajes de commit dejan ver que hubo una revisión; las reglas globales cargadas son las instaladas hoy, iguales para los tres modelos.

Arnés y respuestas: `~/Proyectos/lab-orquestacion/reviewer_study.py` y `results/reviewer-study.jsonl` (fuera de git).
