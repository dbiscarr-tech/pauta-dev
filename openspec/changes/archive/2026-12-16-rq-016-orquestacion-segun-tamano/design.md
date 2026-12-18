## Evidencia

Lab en `~/Proyectos/lab-orquestacion` (`RESULTADOS.md`). Claude Code sin reglas instaladas, tests ocultos, 3 tareas × 3 repeticiones.

| Configuración | USD por corrida | Segundos |
| --- | --- | --- |
| haiku solo | 0,013 | 57 |
| sonnet solo | 0,121 | 35 |
| sonnet coordina haiku | 0,237 | 163 |
| sonnet coordina sonnet | 0,475 | 143 |

La [guía de costo de Anthropic](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence), sección «Orchestrator strategy», dice que en sus mediciones delegar salió a cuenta solo en dos casos: trabajo rutinario con unos pocos casos muy caros, y trabajo más grande que una ventana de contexto.

Límites de la evidencia:
- Todas las corridas válidas aprobaron todo: las tareas no distinguen calidad. La misma guía (sección «Orchestrator strategy») midió que subagentes Haiku 5.5 bajo Opus 5.5 bajan el costo por intento un 32 % y el éxito unos 4 puntos (intervalo 95 %: 1,3 a 7,1), en un benchmark interno de código.
- No se midieron changes grandes ni sesiones largas con contexto acumulado, que es la razón de RQ-005 para orquestar.
- El prompt del orquestador fue propio del lab, no el texto de `METODO.md`.

## Decisiones

**D1. Umbral del orquestador: A.** Diego aprobó la propuesta el 2026-12-16 («si»); se tomó la opción recomendada.
- A (propuesta): 8 o más tareas, o cuando se estime que aplicarlo pasará de ~150K de contexto. Conserva la protección de RQ-005. El 8 no está medido: el lab solo muestra que con 6 no conviene; de 7 en adelante no se midió.
- B: solo cuando Diego lo pida.

**D2. Implementador: Haiku, con subida a Sonnet** tras una corrección fallida. `check` y la lectura del diff siguen siendo de la sesión. El modelo queda en la evidencia de cada tarea, como hoy.

**D2b. Freno (decidido por Diego el 2026-12-16, hallazgo C5).** Cuando 2 tareas de un change suben a Sonnet, las restantes van directo con Sonnet y se avisa. El número 2 no está medido.

**D3. El revisor sigue en Opus.** Sonnet igualó a Opus (8 de 8 defectos), pero solo en diffs chicos.

## Estándares

«Reglas y skills para agentes de código» de `standards/integrations.md`: la regla vive en `global/`, una sola vez.

## Cómo volver atrás

- El texto anterior está en la etiqueta local `reglas-antes-rq-016` (commit `c73dcfc`). Tras el merge: revertir el PR y correr `ia_dev setup`.
- Copia de lo que estaba instalado el 2026-12-16 (reglas del 2026-11-01, anteriores a RQ-011): `~/Proyectos/respaldo-reglas-2026-12-16/instalado/`.
