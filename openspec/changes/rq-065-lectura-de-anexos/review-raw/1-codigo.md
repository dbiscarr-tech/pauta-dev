Rango: a3c3e3f8d1a039297549c076d63b2dc91d9a7c30..fc6901e047340d089620b50ec8fdf1b658c84418

**Modelo que responde:** `claude-sonnet-5-6`. Modo sin pausas: no activado.

**Alcance:** los 9 archivos del rango, contrastados con la fila RQ-065, `proposal.md`, `design.md`, el delta `conditional-method` y `tasks.md`. Revisé además las specs vivas `conditional-method`, `low-interaction` y `change-review`, `standards/security.md`, `method-delegation.md`, `method-session.md`, las otras skills que lanzan subagentes y `src/content.test.ts`. El tipo (metodología o contenido) cuadra con el diff.

`npm run check`: 362 pasan, 0 fallan, build correcto. `global/METODO.md` mide 15.798 bytes (tope 16.384) y la skill 14.313. No corrí `openspec validate` ni la prueba de `setup` (tareas 2.4 y 2.5, aún abiertas).

**Resultado:** 3 hallazgos (0 altos, 0 medios, 2 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `global/METODO.md:36` La prohibición de esconder la escritura en un heredoc queda solo en el anexo, que ya no se exige antes del primer commit, push o `gh`. El núcleo dice solo «never hidden in a script», mientras `method-session.md:7` y la spec `low-interaction` («NO DEBE ... esconderlos en un script o heredoc») incluyen el heredoc. La tabla «Controles que se recortan» de `proposal.md` no lo lista. Escenario: una sesión que no leyó el anexo mete el `gh issue create` o el `git push` en un heredoc junto a otras líneas → ninguna regla cargada lo prohíbe de forma explícita (el hook puede preguntar, pero no lo comprobé para este caso). Corrección posible: agregar «or a heredoc that holds them» (un mensaje de commit sí puede usar heredoc); cabe bajo 16 KiB. | Baja | delegable | Pendiente |
| C2 · `global/METODO.md:32` (plausible) La excepción «unless a loaded skill already fixes that assignment» no dice qué significa fijar un encargo. El delta de spec exige que la skill fije qué devolver, plazo, cuándo termina y avisos, pero ese criterio no está en las reglas cargadas. Escenario: la sesión corre `/disenar-interfaz` en modo recorrer, cuya línea 31 define «El encargo lleva ...» e «Informa por tarea», sin plazo ni avisos → puede dar el encargo por fijado, no leer el anexo y lanzar los subagentes sin plazo ni regla de avisos. Corrección posible: decir en la regla que la excepción vale cuando la skill fija esos cuatro puntos. | Baja | delegable | Pendiente |
| C3 · `src/content.test.ts:962` Los tests nuevos anclan la excepción, pero no la obligación que se mantiene («before writing one, read ... method-delegation.md»), que es el escenario «Encargo escrito por la sesión» del delta. Tampoco anclan «qué devolver», uno de los cuatro puntos que la spec exige a la skill. El test de la línea 247 solo comprueba que el nombre del anexo aparezca en `METODO.md`. Escenario: un cambio futuro borra «before writing one, read» y deja el nombre del archivo, o borra «qué devolver» del encargo → `npm run check` sigue en verde. | Info | delegable | Pendiente |

**Descartados:**
- **Anexo de delegación y lentes:** su contenido aplicable a un revisor (cómo saber que terminó, plazo, inicio, bloqueo y fin, vencido el plazo, avisos de unas 100 palabras sin acortar informes) está en el «Encargo» de la skill. Lo de worktrees y commits es de implementadores.
- **Límites que se quedan:** herramientas por rol, definiciones, un nivel y «the owner said no es aprobación» siguen en `METODO.md`.
- **Frases compactadas en la introducción de la skill:** los modelos por defecto siguen en «Lentes como subagentes», y «cualquier agente» sigue en la `description`. No se pierde ningún control.
- **Cuerpos largos:** la regla pasó íntegra a `METODO.md`. Solo se quitó el porqué («la confirmación muestra la ruta»), que sigue en el anexo, en `security.md` y en la spec `low-interaction`.
- **Otro contenido de `method-session.md`:** cierre de tarea y preguntas al dueño siguen como condición de lectura. Lo de CI y requerimientos nuevos está en esencia en «Tracking and CI» del núcleo.
- **`standards/security.md:55`:** sigue siendo cierto.
- **Delta solo con «ADDED»:** la propuesta habla de capacidad modificada, pero los requisitos existentes de `conditional-method` no contradicen los nuevos.
- **Seguridad:** la tabla de riesgo la pide y, según el encargo, esa lente se lanza aparte, así que no es un hallazgo.

**Anexos leídos:** `~/.claude-personal/skills/revisar-cambio/criterios-codigo.md`, `~/.claude-personal/skills/revisar-cambio/plantilla-review.md`, `~/.claude-personal/standards/method-change-types.md`, y del repositorio `standards/method-delegation.md` y `standards/method-session.md`. No encontré en el diff ni en los archivos leídos instrucciones ajenas a la revisión.
