# Revisiones de RQ-019

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente con `/revisar-cambio` (modelo `claude-opus-5-5`), 2026-12-16, sobre `origin/main...a1c0e6e`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo Sonnet 5.5), según el `Co-Authored-By` de `a1c0e6e`.
- **Alcance:** `standards/ui.md` (regla «Navegación» y cambio de «Menú principal»), `skills/analizar-ux/SKILL.md`, `src/content.test.ts`, y del change `proposal.md`, `design.md`, `tasks.md` y el delta `specs/ux-analysis/spec.md`. Preguntas: coherencia de la regla con el resto de `ui.md`, con `standards/README.md`, `shared-kit.md` y `/auditar-normas`; umbrales contradictorios o ambiguos; si un agente puede aplicarla sin adivinar; el delta de spec (`openspec validate rq-019-lugares-y-vistas --strict`: válido).
- **Resultado:** 5 hallazgos (0 altos, 2 medios, 3 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `standards/ui.md:22-24` Las filas de la tabla se solapan y no dicen cuál manda. «Lugares distintos» describe cualquier menú (la frase anterior dice que el menú solo lleva lugares), así que la fila 3 choca con la fila 1; y «más de 4 páginas en una sección» cabe dentro de «hasta unas 6 páginas en total». Tampoco dice si una pestaña con su propia ruta cuenta como página. Escenario: un rol con 6 páginas, 5 de ellas en una sección (o 5 lugares distintos) → la fila 1 pide menú plano y la fila 3 pide submenú; dos agentes recomiendan formas distintas. El escenario «Lugares distintos» del delta de spec (`specs/ux-analysis/spec.md:10-12`) hereda el choque: recomienda submenú aunque el rol tenga 3 páginas. Corrección propuesta: precedencia explícita (p. ej. «la primera fila que aplica») y la fila 3 como «más de unas 6 páginas: agruparlas en secciones; una sección con lugares distintos va en submenú», con el escenario de la spec alineado. | Media | espera al dueño (elegir la precedencia es elegir comportamiento) | Corregido: el dueño aprobó (2026-12-16) aplicar la regla en orden; las pestañas no cuentan como páginas. |
| C2 · `standards/ui.md:17,27` «hasta que cambie, la app que adopte la regla usa el suyo» contradice la frase «Menú principal» de la línea 17, que exige «los componentes de menú principal del kit de UI compartido», y «el suyo» es ambiguo (¿el menú propio de la app o el del kit?). Escenario: un agente aplica la regla en una app nueva → si usa el menú del kit, deja espacios plegados (contra «el primer nivel no deja nada desplegado»); si hace uno propio, incumple la línea 17 y `/auditar-normas` («Coherencia entre apps») lo marca. Corrección propuesta: decir en la línea 17 que, mientras el kit pliegue espacios, la app que adopta «Navegación» usa un menú propio (o la estructura del kit con su propio menú), y anotarlo en su `docs/decisiones.md`. | Media | espera al dueño (elegir qué menú usa la app) | Corregido: excepción a «Menú principal» mientras el kit pliegue, anotada en `docs/decisiones.md`; pendiente abierto en el kit. |
| C3 · `standards/ui.md:23-24` Sin fila para más de 4 vistas de una misma cosa: la fila 2 cubre 2 a 4 vistas y la fila 3 habla de páginas, no de vistas. Escenario: iniciativas con lista, priorización, calendario, línea de tiempo y tablero (5 vistas de los mismos datos) → ninguna fila aplica y el agente adivina entre pestañas, submenú o «rediseñar». Corrección propuesta: una fila o una frase (p. ej. «más de 4 vistas: las menos usadas como filtro u opción de la vista, no como pestaña»). | Baja | espera al dueño (elegir la forma) | Corregido: más de 4 vistas siguen siendo pestañas, reducidas con filtros. |
| C4 · `standards/ui.md:27` «Con más de una sección, quien la gestiona entra por una pantalla de inicio»: «la» remite gramaticalmente a «una sección», así que no queda claro si la pantalla de inicio es de la app (para el rol que ve varias secciones, como el CISO o el administrador del piloto) o de cada sección (para su responsable). Escenario: app con 3 secciones y un rol que ve las 3 → un agente hace una portada por sección y otro una sola portada de la app. Corrección propuesta: «Un rol que ve más de una sección entra por una pantalla de inicio de la app: …». | Baja | espera al dueño (elegir a quién y a qué nivel aplica) | Corregido: una pantalla de inicio por app, para quien ve más de una sección. |
| C5 · `standards/ui.md:9,18` La regla nueva queda bajo «Pantallas · Decidido el 2026-09-30» sin fecha propia, y `/auditar-normas` revisa «las reglas de `ui.md`, cada una desde que rige». Escenario: auditar una app con menú plegable hecho en noviembre de 2026 → se marca como incumplimiento una regla que el dueño aprobó el 2026-12-16 (`proposal.md`). Corrección propuesta: anotar «(desde el 2026-12-16)» en «Navegación». | Baja | delegable | Corregido (delegado): la regla dice «desde el 2026-12-16»; `check` en verde. |

- **Descartados:**
  - «unas 6» frente al exacto «4»: `ui.md` ya usa umbrales aproximados («unas 50 filas»), y `design.md` los declara orientativos; la desviación de un proyecto ya va a `docs/decisiones.md` por `standards/README.md` (líneas 43 y 69), así que no hace falta repetirlo en la regla. El choque real de umbrales está en C1.
  - Botón «volver» del submenú y «Volver» de la línea 28: son dos cosas distintas (volver al menú principal en la barra y volver a la página madre en el encabezado); no se contradicen.
  - Pantalla de catálogo vs regla en «Pantallas»: la regla es una decisión de patrón, como las demás de esa sección; no necesita entrada de catálogo con formato de `standards/README.md` porque no adopta un estándar externo (lo dice `design.md`).
  - Se quitó «los espacios con más de un enlace se pliegan y la app recuerda los abiertos»: cambio pedido por el requerimiento, no regresión; las apps existentes lo adoptan cuando un requerimiento toque su menú (`standards/README.md`:76).
  - `src/content.test.ts`: el ancla `**Navegación:**` falla si la regla desaparece; para un change de tipo metodología es el test que corresponde.
  - `skills/analizar-ux/SKILL.md:34`: coherente con el requerimiento del delta («comparar las dos formas posibles contando clics»; la decisión sigue siendo del dueño por el requerimiento «Skill /analizar-ux»).
  - Delta de spec: válido con `--strict`; el escenario 1 coincide con la fila 2 de la tabla. El escenario 2 se cubre en C1.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente con `/revisar-cambio` (modelo `claude-opus-5-5`), 2026-12-16, sobre `origin/main...a1c0e6e`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo Sonnet 5.5), según el `Co-Authored-By` de `a1c0e6e`.
- **Alcance:** la regla de `standards/ui.md` y la skill `/analizar-ux`, por ser reglas y skills de agentes.
- **Resultado:** sin hallazgos. Se comprobó que se conserva «ocultar un enlace no es autorización: cada página y acción verifican el permiso» (línea 17) y que el submenú y las pestañas no introducen una vía de acceso sin verificar; que la skill sigue sin editar archivos ni decidir, no lee texto de terceros nuevo y no recibe credenciales ni permisos de push o merge; el diff no agrega dependencias.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|

- **Descartados:** pestañas con ruta propia: cada ruta es una página y la regla de la línea 17 ya exige verificar el permiso en cada una.
