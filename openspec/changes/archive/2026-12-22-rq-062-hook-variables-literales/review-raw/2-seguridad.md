Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..f4e9b9586b6904041870d4f10d147fc4760939b0

## Revisión de seguridad (RQ-062)

- **Quién:** Claude Code, lente de seguridad (modelo que respondió: `claude-opus-5-6`), 2026-12-22.
- **Independiente:** sí (contexto limpio y otro modelo que el implementador).
- **Modo sin pausas:** inactivo.
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los dos commits del rango.
- **Alcance:** `guard.mjs` completo (foco en `resolveLiteral`, líneas 442-463), los tests nuevos, `standards/security.md:47` y el change (proposal, design, spec, tasks).
  - **Pregunta:** qué líneas preguntaban antes y ahora no, y si el shell ejecuta otra cosa que la ruta asignada.
  - **Método:** pasé unas 35 líneas por las versiones 99dc48c y f4e9b95 del hook. Comprobé el efecto real en bash 3.2.57 y zsh 5.9 con `echo` en lugar de `git`. En esas líneas de prueba nunca se ejecutó `git`.
  - **Tests:** `src/claude-permissions.test.ts` pasa 9 de 9, así que ninguno cubre lo que sigue. No corrí `npm run check` completo.
- **Resultado:** 4 hallazgos (1 alto, 2 medios, 1 bajo). S1 a S3 incumplen la spec: «En cualquier otro caso DEBE seguir preguntando».

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `agentes/claude-code/permisos/hooks/guard.mjs:461` La búsqueda de «otra mención del nombre» mira el texto crudo con límites de palabra. No ve el nombre pegado a una opción, partido por comillas, barra o llaves, ni alcanzado por un patrón. Escenario: `U=/tmp/ui; printf -vU git; $U push` pasa de `ask` a sin opinión y bash ejecuta `git push`. Con `UI=/tmp/ui; export U"I"=git; $UI push --force` pasa lo mismo en bash y zsh. | Alta | espera al dueño | Pendiente |
| S2 · `agentes/claude-code/permisos/hooks/guard.mjs:447` `\s*` (al inicio y tras el `cd`) acepta `\r`, `\f` y el espacio duro U+00A0, que para el shell son parte de la palabra. La asignación no ocurre, `$U` queda vacío y corre el primer argumento. Escenario: `<U+00A0>U=/tmp/ui; $U git push --force` pasa de `ask` a sin opinión, y bash y zsh ejecutan `git push --force`. | Media | espera al dueño | Pendiente |
| S3 · `agentes/claude-code/permisos/hooks/guard.mjs:449` La lista de variables que el shell cambia solo está incompleta. Escenario en zsh: `argv=/tmp/ui; set -- git; $argv push --force` pasa de `ask` a sin opinión y ejecuta `git push --force`. En bash ocurre con `BASH_REMATCH=/tmp/ui; [[ git =~ g.* ]]; $BASH_REMATCH push`. | Media | espera al dueño | Pendiente |
| S4 · `agentes/claude-code/permisos/hooks/guard.mjs:457` La exclusión de envoltorios solo cubre los nombres exactos de `WRAPPERS`. Escenario: `U=/usr/bin/caffeinate; $U git push`, y lo mismo con `/usr/bin/arch` y `/usr/bin/ENV` (macOS no distingue mayúsculas), pasan de `ask` a sin opinión. | Baja | espera al dueño | Pendiente |

### Detalle y corrección propuesta

**S1.** Todas estas variantes daban `ask` y ahora no dan opinión. Confirmé en el shell que ejecutan el valor nuevo:
- **Solo bash:** `printf -vU git` y `read -raU <<< git`.
- **bash y zsh:** `read U\I <<< git`, `read U""I <<< git`, `read U{I,X} <<< git`, `export U"I"=git`, y `U\` + salto de línea + `I=git`.
- **Solo zsh:** `U=/tmp/ui; unset -m "[T-V]"; $U git push`. La variable queda vacía y corre `git push`.

No es el límite declarado («un nombre armado al correr»): en casi todas el nombre está escrito en la línea. La spec y el design dicen cubrir `read`, `unset`, `printf -v` y «otra asignación».

Corrección, dos opciones:
- **Recomendada, forma cerrada:** resolver solo si cada comando de la línea, aparte del `cd` y la asignación, tiene como programa `$NOMBRE` o uno de una lista corta que no cambia variables (`echo`, `cat`, `head`, `tail`, `grep`, `sleep`…). Hay que excluir también las asignaciones y las palabras clave. Cierra S1 y la mayor parte de S3. Habría que repetir la medición sobre glpi para ver cuántas preguntas vuelven.
- **Mínima:** quitar comillas, barras y continuaciones de línea, y buscar el nombre como subcadena, sin límites de palabra. Además, no resolver si hay llaves de expansión o `unset -m`. Sigue siendo una lista de casos conocidos.

En ambas, un test por cada variante.

**S2.** Cambiar los dos `\s*` por `[ \t\n]*`. Agregar tests con `\r`, `\f` y U+00A0, al inicio y tras `cd x;`.

**S3.** Confirmados en el shell:
- **zsh:** `argv` (con `set --`), `match` (con `=~`), `cdpath` (con `CDPATH=git`) y `PS1` (con `PROMPT=git`). Los dos últimos son variables ligadas a otro nombre.
- **bash:** `BASH_REMATCH`.
- **Plausible, sin ejecutar:** `MAPFILE` con `mapfile` (bash 4 o posterior; aquí hay 3.2). El hook ya no opina sobre esa línea.

Corrección: cambiar la lista de exclusión por una forma admitida, por ejemplo una o dos letras mayúsculas (`^[A-Z]{1,2}$`). No conozco variables especiales con esa forma, pero conviene comprobarlo con `typeset` en zsh y `set` en bash. Si se prefieren nombres largos, exigir un prefijo propio.

**S4.** Con la ruta literal (`/usr/bin/caffeinate git push`) el hook ya callaba antes del diff, así que cumple la equivalencia que busca el design. Lo que se pierde es la pregunta que daba la variable, y `security.md:47` dice sin matices que la excepción «no cubre envoltorios (`env`, `sudo`, `xargs`)».

Corrección: comparar en minúsculas y sumar `caffeinate`, `arch`, `setsid`, `doas`, `ionice` y `chroot` a una lista propia de esta comprobación. La alternativa es declarar en `security.md` que solo se excluyen los de `WRAPPERS`.

**Sobre la severidad:** el hook no es una frontera de seguridad (RQ-054) y detrás queda el modo de permisos. S1 es Alta porque salta una pregunta de permiso con sintaxis corriente. S2 y S3 exigen un carácter o un nombre poco habitual.

### Descartados

- **Intérpretes por variable** (`U=/usr/bin/python3; $U -c x`): pasa de `ask` a sin opinión, pero `/usr/bin/python3 -c x` ya callaba. Es la equivalencia aprobada y el límite está declarado.
- **`U=/usr/bin/GIT; $U push --force`:** `/usr/bin/GIT push --force` ya callaba antes. Es un límite previo del hook con las mayúsculas en macOS.
- **`/usr/bin/env git push` escrito literal:** ya callaba en 99dc48c. Confirma la nota del design; es anterior a este diff y no lo empeora, porque `U=/usr/bin/env` sigue preguntando.
- **`function f { . ./x; }; f; $U push`:** el `.` no se detecta dentro de `function f {`. No suma riesgo propio, porque el archivo cargado ya puede ejecutar cualquier cosa y `source` es un límite declarado.
- **`xargs $U` y `find -exec $U` con `/bin/rm`:** el primero sigue en `ask`; el segundo sube a `deny` con `-rf`. No se debilitan.
- **`FUNCNAME` en bash:** el hook deja de opinar, pero al probarlo el shell no ejecutó nada.
- **`&&`, tuberías, `if`, `||`, `$U$X`, `${U:-git}`, rutas con comodines o comillas:** siguen preguntando, según los tests que pasan.
- **Otros criterios del anexo:** el diff no agrega dependencias, credenciales, push a `main`, merge delegado ni excepciones del escáner de secretos.

### Verificación de la aprobación

Aprobación anotada en `design.md`, sección «Aprobación». Comando, con el script de la carpeta del anexo:

`node /Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/verificar-aprobacion.mjs verificar "si" --sesion be4162dd-9f7f-4a8e-b70d-7db47b20edde --uuid a4d181cd-9428-40c9-8ab8-c99cbf2c6a6a`

Salida completa, código 0:
```
verificado (2026-12-22T22:35:49.131Z); lee el mensaje y confirma que aprueba:
«si»
```

- **Resultado:** verificada. El mensaje es afirmativo y no contiene rechazo.
- **Lo que no prueba:** el script no muestra la pregunta a la que responde. Que sea «¿Apruebas la propuesta de RQ-062 para que la aplique?» lo dice solo `design.md`.
- **Cambios posteriores:** comparé `design.md` y la spec entre 7b58861 y f4e9b95. Los cambios solo restringen la regla (sin `&&`, sin variables del shell, sin envoltorios), como dice la nota.
- **Alcance:** la aprobación cubre la regla descrita, no los huecos S1 a S3, que la contradicen.

### Anexos leídos

- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md`
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`

De `standards/security.md` leí el inicio de «Agentes de código» y el párrafo que cambia el diff, no la sección entera. `AGENTS.md` y `CLAUDE.md` los tuve en el contexto.

**Otras notas:** no modifiqué ningún archivo. En el árbol de trabajo hay un archivo sin seguimiento que no es mío, `openspec/changes/rq-062-hook-variables-literales/review-raw/1-codigo.md`; no lo leí, para mantener la independencia. Ningún archivo leído pedía algo ajeno a la revisión.

