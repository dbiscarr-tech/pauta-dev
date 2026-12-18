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
