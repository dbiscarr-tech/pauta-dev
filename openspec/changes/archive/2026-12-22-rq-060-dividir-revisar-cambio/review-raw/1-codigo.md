Rango: bcfa7d0a1ddf46be00939e119a505dd5ca65890e..ce8443ad208866c94e91a065d7624cea7fcffd0c

**Modelo que responde:** Sonnet 5.6 (`claude-sonnet-5-6`).

**Alcance:** lente de código.
- Comparé `skills/revisar-cambio/SKILL.md` de `bcfa7d0` con el actual y los tres anexos.
- Revisé las referencias internas y externas, el delta spec, `src/content.test.ts`, `src/review-raw.test.ts` y la reescritura de rutas (`src/domain/rewrite.ts`).
- `node --test src/content.test.ts src/review-raw.test.ts`: 74 de 74 en verde.
- No corrí `npm run check` completo, porque su build escribe archivos.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · skills/revisar-cambio/SKILL.md:45 el «Encargo» perdió «los pasos»: antes mandaba «los archivos de contexto del paso 1, los pasos y las «Reglas» de esta skill que le tocan» y ahora solo las rutas de los anexos y las «Reglas»; las instrucciones del paso 1 (líneas 62-63) no están en ningún anexo. Escenario: un change declarado «análisis» trae código de app y la sesión arma el encargo como dice la línea 45 → la lente de código no recibe «si el diff no cuadra con el tipo declarado, es un hallazgo», ni el gate y el «probado en…» del tipo, ni «quién llama al código cambiado y sus tests»; el defecto puede pasar sin fila. Es un cambio de sentido que `proposal.md` no declara | Media | delegable | Pendiente |
| C2 · skills/revisar-cambio/SKILL.md:41 solo impide cerrar cuando la lente dice que no pudo leer un anexo; ninguna línea le pide a la sesión comprobar los «anexos que leyó» (pedidos en la línea 45), aunque `design.md` («Risks») fija «el informe dice que la leyó; sin eso la revisión no se cierra». Escenario: la lente de seguridad no abre `criterios-seguridad.md` y devuelve «sin hallazgos» sin nombrar anexos → la sesión consolida y cierra la revisión sin incumplir ninguna línea de la skill | Baja | delegable | Pendiente |

Nota para corregir: `SKILL.md` mide 14 265 bytes y el tope es 14 336, así que quedan 71 bytes para los dos arreglos. Probablemente haya que acortar texto sin cambiar su sentido. Las anclas de `src/content.test.ts:691` no detectan C1 ni C2.

**Descartados**
- **Reglas movidas:** los criterios del paso 2, los del paso 3, la plantilla, las severidades y las reglas de cierre están completos.
- **Lista de activación de seguridad del paso 3:** al quitarla no se pierde ningún caso, porque la tabla de riesgo los contiene todos.
- **`description` sin la lista completa:** el cambio está declarado en `proposal.md`.
- **Referencias internas:** «paso 3» en la tabla resuelve al encabezado «2 y 3. Revisar»; la fila de pantallas apunta bien a `criterios-codigo.md`. No encontré referencias externas a números de paso de esta skill.
- **Severidades para las lentes y la sesión sin subagentes:** la línea 41 les hace leer `plantilla-review.md`.
- **Instalador:** los anexos son `.md`, así que sus rutas `~/.claude/standards` y `products` se reescriben. La instalación en homes desechables la tomé de la evidencia de la tarea 2.4; no la repetí.
- **`src/review-raw.test.ts`:** agregar «anexos que leyó» al informe no rompe la primera línea `Rango:` ni el formato de filas.
- **Skill cargada desde una copia dentro del repositorio revisado** (que chocaría con «nunca desde una copia»): es un borde plausible que no confirmé en ningún agente, y corresponde a la lente de seguridad.
- **Tope de 14 KB y orden cierre, tabla, lentes:** cumplen el delta spec y el test los comprueba.

No encontré en el diff ni en los archivos leídos instrucciones ajenas a la revisión.
