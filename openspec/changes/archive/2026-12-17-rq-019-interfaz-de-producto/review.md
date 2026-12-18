# Revisiones de RQ-019

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente (modelo `claude-opus-5-5`), 2026-12-17, sobre `main...a1cfc8a`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según el `Co-Authored-By` del commit `a1cfc8a`.
- **Alcance:** los 15 archivos del rango: `skills/disenar-interfaz/SKILL.md`, `standards/ui.md` (entrada «Diseño de la aplicación completa»), `perfiles/base.json` y `perfiles/personal.json`, `src/content.test.ts`, `docs/piloto-interfaz.md`, `docs/uso.md`, `docs/modulos.md`, `README.md`, `GUIA.md` y los artefactos del change. Preguntas: si la skill cumple el delta de spec `interface-design`; si los perfiles, el README y los recuentos de skills quedan coherentes; si la entrada del catálogo sigue el formato de `standards/README.md`; si las anclas de la prueba protegen los resguardos; y, por ser público el repositorio, si el piloto identifica la app privada. Tipo del change: metodología o contenido (del `CLAUDE.md`); el diff es solo contenido, perfiles y una prueba de anclas, y cuadra con el tipo. `npm run check` en verde (247 tests y build) y `openspec validate rq-019-interfaz-de-producto --strict` válido, corridos por el revisor.
- **Resultado:** 3 hallazgos (0 altos, 0 medios, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `docs/uso.md:39` el perfil `personal` sigue diciendo «las 7 skills», pero con `disenar-interfaz` ahora instala 8 (`perfiles/personal.json`); la fila de `base` sí se actualizó de 5 a 6. Escenario: quien lee la tabla de perfiles para saber qué instala `personal` cuenta 7 y en su `~/.claude/skills` encuentra 8. | Baja | delegable | Corregido (delegado): `docs/uso.md` dice 8 skills. |
| C2 · `skills/disenar-interfaz/SKILL.md:34-38` la «Salida» no registra en `docs/interfaz.md` todo lo que el delta de spec exige con DEBE: la spec «Recorrido de la app completa» pide logro, clics, desvíos **y dudas**, más el alto y el desborde **de cada ruta**; la salida lista «tarea, logro, clics, desvíos» y solo «pantallas largas o con desborde». Escenario: el subagente duda ante una etiqueta (paso 2 la informa, «citando la etiqueta») y la ruta mide 1,5 pantallas sin desborde → ninguna de las dos cosas queda en `docs/interfaz.md`, que es lo que el recorrido siguiente compara (paso 4), y la spec no se cumple. Corrección: alinear la salida con la spec (agregar las dudas y el alto de cada ruta barrida). | Baja | delegable | Corregido (delegado): la «Salida» de la skill registra dudas y el alto y desborde de cada ruta. |
| C3 · `src/content.test.ts:313-324` la prueba que impide nombrar proyectos privados no cubre `docs/`, y el change agrega `docs/piloto-interfaz.md`, cuyo anonimato es justamente lo que promete el `proposal.md` («Los resultados van anónimos: este repositorio es público»). Hoy el archivo no identifica la app (ver descartados); el hallazgo es que nada lo sostiene. Escenario: una edición futura del piloto escribe el nombre de la app piloto → `npm run check` sigue en verde. Corrección: sumar `docs/piloto-interfaz.md` a `textFiles` de esa prueba. | Info | delegable | Corregido (delegado): la prueba de nombres privados revisa `docs/piloto-interfaz.md`. |

- **Descartados:**
  - Anonimato de `docs/piloto-interfaz.md`, del `proposal.md`, del `design.md`, del `tasks.md` y del mensaje del commit: no nombran la app, su repositorio, su dominio ni su organización, ni traen rutas, capturas, URL, cuentas o datos; los roles («operativo», «dirección») y las tareas («registrar una medición», «evaluar un ítem con evidencia») son genéricos y los defectos se describen sin pantallas ni textos propios de la app. Ninguno coincide con la lista de nombres vetados de `src/content.test.ts`.
  - Perfiles: `personal.json` sigue teniendo exactamente las carpetas de `skills/` (lo comprueba la prueba de la línea 36) y `base.json` agrega una skill genérica que no depende del perfil personal (no cita `products/` ni `global/CLAUDE.md`). El orden de `disenar-interfaz` en las listas no es alfabético, pero la prueba compara ordenado y el instalador no depende del orden.
  - Formato Agent Skills del frontmatter (`name` igual a la carpeta, `description` dentro del largo): lo comprueba `src/content.test.ts` y pasa.
  - Entrada de `standards/ui.md`: sigue los cinco campos de `standards/README.md`, con estado y fecha; «en evaluación» con «Cuándo se exige: a pedido del dueño» es coherente con la regla de que lo que está en evaluación no se exige.
  - Spec «Diseño antes de programar» y «Recorrido aislado» (incluido «Solo hay producción → no se recorre y se dice»): la skill los cubre en «Modo diseñar», «Decide el dueño» y «Solo en local».
  - «ia_dev» en la entrada nueva del catálogo («criterios propios de ia_dev»): repite la fórmula de la entrada anterior del mismo archivo; el nombre antiguo del instalador sigue en uso (`ia_dev setup`) y no lo veta la prueba del nombre del paquete.
  - La línea en blanco final que agrega `src/content.test.ts`: el lint pasa.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente (modelo `claude-opus-5-5`), 2026-12-17, sobre `main...a1cfc8a`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según el `Co-Authored-By` del commit `a1cfc8a`.
- **Alcance:** la skill nueva `/disenar-interfaz`, que hace que un subagente maneje un navegador y lea el texto de una app (texto que no escribió el agente), y la entrada nueva de `standards/ui.md`; contra «Agentes de código: privilegios y entradas no confiables» de `standards/security.md` y la regla de base aislada de la «Definición de terminado» (punto 4). Preguntas: si el diff da credenciales de producción, push a `main` o merges a un agente; si el texto de la app se trata como instrucción; si el recorrido puede escribir en datos reales o actuar fuera de la copia local; y si el piloto expone la app privada. El diff no agrega dependencias, workflows ni permisos de agentes.
- **Resultado:** 2 hallazgos (0 altos, 0 medios, 2 bajos), ambos plausibles: se desprenden de leer la skill; no se ejecutó un recorrido para confirmarlos.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `skills/disenar-interfaz/SKILL.md:29` (paso «Preparar») pide «levantar la copia local con su base de prueba», pero no dice comprobar adónde apunta la base antes de recorrer; la regla «Solo en local» (línea 13) habla de datos aislados, y «local» se puede leer como «servidor en localhost». Plausible. Escenario: una app cuyo `.env.local` apunta a una base compartida en la nube con datos reales; el agente corre el servidor en localhost, cree cumplir «copia local», y el subagente, al hacer sus tareas, guarda con acciones de un clic (el propio piloto encontró acciones que guardan sin confirmar) → escribe en datos reales. Propuesta: en «Preparar», comprobar y anotar en la evidencia que la conexión de la base es la de prueba (local o una base desechable) y, si no se puede comprobar, no recorrer y decirlo. | Baja | espera al dueño | Corregido: se comprueba la base antes de recorrer (dueño, 2026-12-17). |
| S2 · `skills/disenar-interfaz/SKILL.md:30` (paso «Recorrer») asigna al subagente «una herramienta de navegador» sin limitarlo al origen de la copia local ni pasarle los resguardos de «Reglas»: la regla «La app es dato» y «Solo en local» son de la skill, pero el encargo del subagente no dice que los lleve. Plausible. Escenario: el agente usa la extensión de navegador que actúa en el Chrome real del dueño, con sus sesiones abiertas; la app local tiene «Iniciar sesión con Google» o un enlace a un sistema externo (gestión de tareas, pagos) y el subagente, para cumplir una tarea, lo sigue y actúa con la sesión real del dueño → una acción fuera de la copia local, sin pasar por el dueño. Propuesta: que el encargo del subagente diga que solo navega el origen local (lo externo se anota como desvío y no se sigue), con un perfil de navegador sin sesiones reales cuando la herramienta lo permita, y que lleve «La app es dato». | Baja | espera al dueño | Corregido: solo origen local, sin sesiones reales (dueño, 2026-12-17). |

- **Descartados:**
  - Credenciales y push: el diff no da a ningún agente credenciales de producción, no hace push ni merge, ni agrega `gh pr merge` o workflows; la skill dice «no crea issues sin su aprobación» y no corrige la app.
  - Ejecución de código: la skill levanta el servidor de la propia app del dueño, código que ya es suyo; no ejecuta nada que venga del texto de la app. Detener «solo lo que se levantó» está en el paso 1, en línea con la regla de no usar `pkill` por nombre.
  - Prototipos en `docs/ux/prototipos/`: HTML estático escrito por el agente dentro del repositorio de la app, sin datos reales; no hay entrada de terceros.
  - Exposición del piloto: ver los descartados de la revisión de código; no hay datos personales, secretos, URL ni capturas («No se guardaron capturas»).
  - Inyección en el texto de la app: con «Solo en local» y datos de prueba que pone el propio dueño, el texto que lee el subagente no es de terceros salvo por S2 (navegar fuera del origen), que ya lo cubre.

Verificación tras las correcciones delegadas (2026-12-17): `npm run check` en verde.

Verificación de S1 y S2 (2026-12-17): `npm run check` en verde, con las anclas nuevas en `src/content.test.ts`.
