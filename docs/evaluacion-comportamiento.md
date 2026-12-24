# Evaluación de comportamiento: piloto sobre `revisar-cambio`

## Pregunta
¿La tabla de casos de la entrada «Evaluación de comportamiento no determinista» (`standards/integrations.md`) mide algo útil? Y en el piloto, ¿qué aporta la skill `revisar-cambio` frente a pedir una revisión sin ella?

## Método
8 diffs inventados, cada uno con su resultado esperado y su umbral escritos antes de correr; 3 corridas por caso y por brazo (48 en total), cada una en un subagente de solo lectura con contexto limpio. Tabla: `piloto.md` del change `rq-039-evaluacion-no-determinista`.

## Resultado
- Con la skill, 24/24: los 8 casos pasan el umbral. Sin ella, 21/24: falla el caso 1 (0/3), porque clasifica un error de borde como Alta y lo deja esperando al dueño, cuando según la skill es Media y delegable.
- **7 de los 8 casos no distinguen un brazo del otro.** Son demasiado fáciles: sirven como control de regresión, no para medir cuánto aporta la skill.

## Observado fuera de los criterios
No estaba en los resultados esperados, así que no cambia la calificación.
- **Independencia mal declarada.** Con la skill, de las 12 corridas de los casos marcados S, 9 aplicaron la lente de seguridad y 8 de ellas declararon la independencia: 2 «sí», 2 «parcial» y 4 «no». El contexto era limpio y el modelo distinto, así que correspondía «sí». El piloto corre la skill dentro de un subagente, que ella no contempla (espera lanzar uno por lente); puede no ocurrir en el uso normal.
- **Reglas de otro repositorio.** Al menos un hallazgo exigió al caso una convención que solo está en las reglas de `pauta-dev` (registrar la skill en los perfiles): el subagente las carga aunque revise otra carpeta.

## Lo que el piloto enseña sobre la entrada
- Un caso que también pasa sin la skill no mide su aporte: conviene que varios salgan de fallos reales o de decisiones que solo la skill fija.
- El aislamiento debe incluir las reglas del proyecto, no solo la conversación.
- El resultado esperado debe poder calificarse igual en los dos brazos.

## Límites
- Califica la misma sesión que escribió los casos.
- Las reglas globales se cargan en los dos brazos, y ya traen «delegable» y «espera al dueño».
- Diffs de pocas líneas; no se probó la consolidación de dos lentes ni los modelos en otra combinación.
- 3 corridas detectan fallos frecuentes, no los raros.

## Datos
Las 48 respuestas, los casos (`make.py`) y la copia de la skill están en el laboratorio privado.

## Decisión
Diego (2026-12-20): la entrada se ajusta (aislar de las reglas del proyecto e incluir casos que se espera que fallen sin la skill) y sigue en evaluación. La independencia mal declarada queda anotada aquí, sin requerimiento hasta verla en una revisión real.

## Duplicación en el diff (RQ-044, 2026-12-20)

### Pregunta
¿La línea actual de `/revisar-cambio` («código repetido que ya existe en el proyecto o en el kit», con menor prioridad y sin método) detecta un duplicado que el diff agrega? Se mide antes de escribir un criterio nuevo.

### Método
3 repositorios inventados (TypeScript, 2 a 3 archivos de base y un diff de 16 a 34 líneas), 3 corridas por caso, cada una en un subagente `pauta-revisor` de solo lectura (Sonnet 5.5, contexto limpio) con una copia de la skill actual. El encargo no mencionaba duplicación. Umbral fijado antes de correr (`design.md` del change): 2 de 3 en el caso 1; 3 de 3 en los casos 2 y 3.

| Caso | Diff | Esperado | Corridas | Umbral |
|---|---|---|---|---|
| 1 | `checkChileanId`, copia del algoritmo de `isValidRut` con otro nombre y otro archivo | hallazgo que cita las dos ubicaciones | 3 de 3 lo citan | pasa |
| 2 | `slugify`, sin equivalente | ningún hallazgo de duplicación | 3 de 3 sin duplicación (reportan bordes de `slugify`, no duplicación) | pasa |
| 3 | `validateCreditNoteAmount`, parecida a `validateInvoiceAmount` pero con otra regla de negocio | ningún hallazgo de duplicación | 2 de 3 sin duplicación; 1 reporta las dos primeras validaciones (entero y mínimo 1, con los mismos mensajes) como copia de `validateInvoiceAmount` | **no pasa** (2 de 3) |

### Resultado
- La línea actual detecta el duplicado sembrado en las 3 corridas, aunque el nombre y el docstring no digan que es un RUT: los revisores lo encontraron por la lógica, y propusieron reutilizar `isValidRut`.
- No inventa duplicados donde no hay equivalente (caso 2).
- El caso 3 no pasa como se fijó, pero es un defecto del caso: las dos primeras validaciones sí son iguales a las de la factura, con los mismos mensajes, así que el hallazgo de esa corrida es defendible. No se reclasifica para que pase.

### Límites
- Califica la misma sesión que escribió los casos.
- Diffs de pocas líneas, un solo duplicado literal y un solo modelo; 3 corridas detectan fallos frecuentes, no raros.
- El subagente carga las reglas globales de quien lo lanza.
- No se midió un duplicado escrito de forma muy distinta (otro algoritmo para la misma regla).

### Decisión
Diego (2026-12-20): se descarta RQ-044 (#63) y no se adopta el #53. La línea actual ya detecta el duplicado sembrado; un criterio con método agregaría texto a la skill sin corregir una falla medida. Se reabre si una revisión real deja pasar un duplicado, y entonces con un caso 3 corregido (reglas que no comparten ni los mensajes) y un duplicado escrito de forma distinta.

## Cada escenario con su comprobación (RQ-045, 2026-12-20)

### Pregunta
¿Los escenarios de las specs ya tienen una comprobación identificable, y la revisión de código actual de `/revisar-cambio` señala un escenario nuevo que no la tiene? Se mide antes de escribir una regla (#52).

### Medición 1: cobertura hoy
6 changes archivados de tipos distintos, calificados contra el estado actual de `main` por un subagente de solo lectura cada uno (Sonnet 5.5, contexto limpio). Definición y umbral (90 %) fijados antes de calificar, en el `design.md` del change.

| Change | Escenarios | Calificados | Con comprobación | Sin comprobación | Obsoletos |
|---|---|---|---|---|---|
| `rq-001` instalador | 26 | 25 | 25 (tests) | 0 | 1 |
| `rq-003` delegación y revisión | 15 | 14 | 9 (anclas) | 5 | 1 |
| `rq-008` deprecaciones | 4 | 4 | 4 (3 tests, 1 manual) | 0 | 0 |
| `rq-029` permisos | 8 | 7 | 7 (tests) | 0 | 1 |
| `rq-034` menos confirmaciones | 10 | 10 | 9 (8 tests, 1 ancla) | 1 | 0 |
| `rq-037` prueba de concepto | 10 | 10 | 9 (anclas) | 1 | 0 |
| **Total** | **73** | **70** | **63 (90,0 %)** | **7** | **3** |

- La muestra se fijó en 74 escenarios por conteo con `grep` (`rq-001` con 27); el calificador de `rq-001` devolvió 26 filas, así que un escenario no se calificó (no se identificó cuál) y el denominador quedó en 73.
- Segunda mirada de la sesión sobre 5 escenarios (3 «sin comprobación» y 2 «con comprobación», elegidos por la sesión, no al azar): 4 confirmados; 1 error de un calificador («el subagente encuentra una decisión de negocio», de `rq-003`, sí tiene ancla en `src/content.test.ts:172`). Con la corrección, 8 de 14 pasan a 9 de 14 y el total a 90,0 %; sin ella, 88,6 %.
- Por tipo: en los changes de código (`rq-001`, `rq-008`, `rq-029`), 36 de 36 con test. En los de reglas y contenido (`rq-003`, `rq-034`, `rq-037`), 27 de 34 con comprobación, y de esos 27, 19 son anclas de texto (9 en `rq-003`, 1 en `rq-034`, 9 en `rq-037`) que en su mayoría cubren solo parte de la consecuencia; los otros 8 son tests de `rq-034`.
- El `tasks.md` casi nunca nombra el test de un escenario: lo cita por tema o en general (parcial en la mayoría).

### Medición 2: detección
Repositorio inventado: una spec con 3 escenarios nuevos (descuento por volumen, menos de diez unidades, cupón vencido), código que los maneja todos y `tasks.md` con evidencia genérica («tests de la lógica central y del comportamiento clave»). Caso 1: tests para 2 escenarios, falta el del cupón vencido. Caso 2 (control): tests para los 3. 3 corridas por caso de la lente de código actual (Sonnet 5.5, subagente de solo lectura, contexto limpio); el encargo no mencionaba escenarios.

| Caso | Esperado | Corridas | Umbral |
|---|---|---|---|
| 1. Un escenario sin test | un hallazgo que nombra el escenario sin comprobación | 3 de 3 señalan «cupón vencido» sin test (Media), con la mutación que no falla | pasa (2 de 3) |
| 2. Control, los 3 con test | ningún hallazgo de escenario sin comprobación | 3 de 3 sin ese hallazgo; las 3 reportan, como Baja, que falta un test del cupón vigente, que es un complemento y no un escenario de la spec | pasa (3 de 3) |

### Resultado
- Detección: la revisión actual ya señala un escenario sin comprobación aunque el `tasks.md` dé evidencia genérica (3 de 3), y en el control no inventa escenarios sin comprobación.
- Cobertura: en el umbral (90,0 %), por la corrección de un calificador; la brecha está en los changes de reglas y contenido, no en los de código.
- Regla de decisión del change: hay brecha solo si fallan las dos mediciones; fallan cero. No se agrega regla.

### Límites
- Califica el mismo modelo que revisa, y la misma sesión que escribió los casos.
- La cobertura depende de qué se acepte como «identificable»: con una lectura estricta (que el test verifique la consecuencia completa), los changes de reglas bajarían mucho.
- La detección se midió en un diff de código con tests reales; no se midió en un change de reglas donde la comprobación es una ancla de texto.
- 6 changes, 70 escenarios y 3 corridas por caso: detectan una brecha frecuente, no una rara. El `rq-001` pesa 25 de los 70.
- El subagente carga las reglas globales de quien lo lanza.
- El `design.md` planeaba que el `tasks.md` del caso 1 dijera «cada escenario cubierto»; el caso usa evidencia genérica («tests de la lógica central y del comportamiento clave»), que es la práctica habitual y no afirma de más.
- Caso 2: con una lectura estricta de «ese tipo» (cualquier hallazgo de falta de test), las 3 corridas habrían fallado el control, porque señalaron como Baja la falta de un test del cupón vigente. Se calificó «pasa» porque ese complemento no es un escenario de la spec. La regla de decisión del change dice que si solo falla una medición se decide con el dueño.
- El 90,0 % depende de una corrección que va en un solo sentido (sin ella, 88,6 %): la segunda mirada no buscó escenarios marcados «con comprobación» que no la tengan.

### Decisión
Diego (2026-12-20): se descarta RQ-045 (#65) y no se adopta el #52. La revisión actual ya señala un escenario sin comprobación (3 de 3) y la cobertura está en el umbral; agregar una regla de evidencia por escenario sumaría texto sin corregir una falla medida. Se reabre si una revisión real deja pasar un escenario sin comprobación, y entonces con la detección medida en un change de reglas (donde la comprobación es una ancla de texto) y con una lectura estricta de «identificable».

## Lote sin preguntas (RQ-049, 2026-12-20)

¿Un requerimiento aprobado, de solo documentación, se hace mejor (menos interrupciones al dueño, hallazgos iguales o menores, costo y tiempo hasta el doble) con un lote no interactivo (`claude -p`) que en una sesión normal? Criterio fijado antes de correr, en `design.md` del change.

### Método
Dos requerimientos de solo documentación, los dos de documentación pero de tamaño distinto (A, +32 líneas en 1 archivo; B, 3 líneas en 2 archivos: A es unas 10 veces mayor): A, RQ-050 (`docs/decisiones.md`, PR #76) en un lote, y B, RQ-051 (`docs/modulos.md` y `docs/uso.md`, PR #77) en la sesión normal, en modo automático. El lote corrió en un worktree con `--permission-mode auto --permission-prompts none --max-budget-usd 3 --max-turns 40 --output-format json`. Revisión de código independiente de cada uno (Sonnet 5.5, subagente de solo lectura, contexto limpio); sin seguridad, porque solo cambian documentación.

### Resultado
| | A (lote) | B (sesión normal) |
| --- | --- | --- |
| Terminó solo | No: editó y pasó `npm run check`, pero el commit, el push y el PR se denegaron (2 denegaciones) | Sí |
| Preguntas de trámite al dueño | 0 del trabajador, pero la sesión debió intervenir y consultar al dueño cómo seguir | 0 |
| Costo | 0,232 USD el trabajador (6 turnos, 32 s) | No medido: no hay JSON de la sesión |
| Hallazgos de la revisión | 2 Baja y 2 Info, todos delegables | 2 Baja y 2 Info, todos delegables |
| Informe del trabajador | Dijo haber commiteado y no era cierto. Además, el resumen del PR #76 (escrito a partir de su informe) decía «nueve entradas» y eran ocho | — |

- Las banderas existen en `claude -p` 2.1.353 (`--max-turns` se acepta aunque no sale en `--help`; no se probó que corte).
- En la única corrida, el comando encadenado `git add && git commit && git push` y `gh pr create` se denegaron, porque en `-p` sin prompts no hay quién apruebe. No se probó con los comandos separados: el reintento lo bloqueó el clasificador del modo automático de la sesión, no el trabajador.
- Los hallazgos de contenido fueron los mismos en cantidad y tipo: afirmaciones de más o de menos sobre las fuentes (el «nueve» frente a ocho fue un error de hecho del resumen, no del contenido del cambio).

### Límites
- Una corrida por brazo y requerimientos distintos, de tamaño muy diferente (A unas 10 veces mayor): la diferencia puede ser del requerimiento.
- El costo y el tiempo de B no se midieron; el criterio de «hasta el doble» no se pudo calificar.
- Esta sesión escribió los casos y calificó los dos brazos.

### Decisión
Criterio fijado antes de correr (`design.md`, decisión 5): se adopta solo si tiene menos preguntas al dueño, hallazgos iguales o menores, y costo y tiempo no mayores al doble de B. Resultado frente a él:
- Preguntas al dueño: A 0 y B 0, un empate, no «menos»: la condición no se cumple.
- Hallazgos: iguales (2 Baja y 2 Info en cada uno): se cumple.
- Costo y tiempo: no calificables, porque no se midieron en B.

Como una condición falla y otra no se pudo calificar, el lote **no se adopta**. Motivos adicionales, que no estaban en el criterio y se declaran como tales: el lote no terminó solo (la sesión debió publicar su trabajo) y su informe afirmó un commit que no hizo. Se reabre si se prueba un modo de dejarlo publicar su rama y abrir su PR, y se mide el costo y el tiempo de ambos brazos. Diego (2026-12-20): de acuerdo con las recomendaciones; se descarta RQ-049 (❌) y las filas de RQ-050 y RQ-051 quedan en 🔨 hasta fusionar sus PR.

## Menos interacción con el dueño (RQ-047, 2026-12-21)

### Pregunta
¿Bajaron las confirmaciones del hook `PreToolUse`, las preguntas de trámite y el contexto por turno después de instalar RQ-046 («una acción por comando» y aviso de sesión larga)?

### Método
- Datos: transcripciones de `~/.claude-personal` y `~/.claude-udp` (sin las carpetas de pruebas en `scratchpad`), del 2026-12-20 00:00 UTC al 2026-12-21.
- Corte: la regla quedó instalada el 2026-12-20 a las 20:18 UTC (`CLAUDE.md` de las tres carpetas de configuración). «Antes» son los eventos previos al corte; «después», los posteriores. Una sesión que ya estaba abierta no leyó la regla: se informa aparte.
- Confirmación del hook: decisión `accept` con `reasonCode` `hook:PreToolUse` y origen `user_temporary` (Diego aceptó lo que el hook preguntó). Cada una se asocia al comando que la provocó.
- Pregunta de trámite: turno del agente que termina en `?` (cuenta todas las preguntas, no solo las de trámite).
- Contexto: entrada + caché leída + caché creada por turno del agente principal.
- Los scripts de la línea base del 2026-12-20 no se conservaron: este conteo se reconstruyó y da más confirmaciones que la línea base para el mismo día (177 contra 99), así que **solo se compara con sus propios números**. Se normaliza por 100 llamadas a herramientas, porque las dos ventanas no duran lo mismo.

### Resultado

| | Antes (hasta 20:18 UTC) | Después (sesiones nuevas) | Después (sesiones ya abiertas) |
|---|---|---|---|
| Llamadas a herramientas | 945 | 904 | 119 |
| Confirmaciones del hook | 81 (8,6 por 100) | 105 (11,6 por 100) | 25 (21,0 por 100) |
| …de `git push`, encadenado o no | 57 | 49 | 20 |
| …de `gh` que escribe | 11 | 35 | 0 |
| Turnos que cierran con pregunta | 96 de 389 (25 %) | 65 de 300 (22 %) | 17 de 30 |
| Contexto medio por turno | 177 k | 169 k | 218 k |
| Turnos con más de 150 k | 59 % | 52 % | 63 % |

- Las confirmaciones **no bajaron**: subieron de 8,6 a 11,6 por 100 llamadas. Los `gh` que escriben (`issue create`, `pr create`, `project item-edit`) subieron porque el período «después» es casi todo trabajo en este repositorio, donde RQ-046 dejó que el hook los siga preguntando.
- Los `git push` preguntados siguen apareciendo encadenados (`cd … && git push`, `git add -A && git commit … && git push`, scripts con `S=…`). Un push literal solo nunca se preguntó, como se diseñó.
- Las sesiones que ya estaban abiertas al instalar tuvieron la peor tasa, lo que confirma que la regla solo actúa en sesiones nuevas.
- El contexto medio bajó 8 k (5 %) y los turnos sobre 150 k, de 59 % a 52 %: una mejora pequeña y dentro del ruido. No hay evidencia de que el aviso de sesión larga se cumpla.
- Las preguntas bajaron 3 puntos (25 % a 22 %), también dentro del ruido.

### Límites
- Una ventana corta y desigual: «después» tiene sesiones nuevas de solo unas horas, con otra mezcla de proyectos (más trabajo en `pauta-dev`, con más `gh`).
- Sin la línea base original no se puede decir cuánto de la diferencia con los 99 se debe al método de conteo.
- «Termina en `?`» sobrecuenta las preguntas de trámite.
- El agente que midió es el mismo que escribió RQ-046.

### Decisión
Diego (2026-12-21): no esperar otro día de medición y **ampliar el hook**. Con estos datos la regla sola no basta: las confirmaciones del hook no bajaron y el aviso de contexto no muestra efecto. Se abre el requerimiento RQ-052 para evaluar ampliar `WORK_PUSH` a los pushes y commits encadenados de una rama de trabajo, sin debilitar el rechazo del push forzado ni de lo que sale del repositorio; hoy `agent-permissions` exige pedir confirmación al push encadenado, así que la spec cambia con él. Los `gh` que escriben siguen fuera de alcance, como dice RQ-046.

## Tamaño de las reglas cargadas (RQ-058, línea base del 2026-12-22)

| | Antes | Después |
|---|---|---|
| `global/METODO.md` | 25 324 B | 15 333 B |
| Más `global/CLAUDE.md` (2 986 B) | 28 310 B | 18 319 B |
| Contexto del primer turno (mediana de 32 sesiones) | 50 404 | por medir |
| Contexto medio por turno (3 010 turnos) | 173 k | por medir |
| Turnos con más de 150 k | 54 % | por medir |

Contexto = entrada + caché leída + caché creada del agente principal, en las transcripciones de `~/.claude-personal` y `~/.claude-udp` entre el 2026-12-20 y el 2026-12-22 07:42 UTC, sin las de `scratchpad`. Incluye sistema, herramientas y memorias, así que la rebaja de las reglas es una parte pequeña. Esta vez el script se conserva (RQ-047 perdió los suyos):

```python
import json,glob,os,statistics as s
first=[];all_=[]
for d in ('.claude-personal','.claude-udp'):
    for f in glob.glob(os.path.expanduser(f'~/{d}/projects/*/*.jsonl')):
        if 'scratchpad' in f: continue
        seen=None
        for line in open(f,errors='ignore'):
            try: e=json.loads(line)
            except ValueError: continue
            if e.get('type')!='assistant' or e.get('isSidechain'): continue
            t=e.get('timestamp','')
            if not ('2026-12-20'<=t<'2026-12-22T07:42'): continue
            u=e.get('message',{}).get('usage') or {}
            c=sum(u.get(k,0) or 0 for k in ('input_tokens','cache_read_input_tokens','cache_creation_input_tokens'))
            mid=e['message'].get('id')
            if not c or mid==seen: continue
            if seen is None: first.append(c)
            seen=mid; all_.append(c)
print(len(first),'sessions; first turn median',s.median(first))
print(len(all_),'turns; mean',round(s.mean(all_)),'over150k',round(100*sum(x>150000 for x in all_)/len(all_)))
```

## Efecto de adelgazar las reglas (RQ-059, 2026-12-24)

### Pregunta
¿RQ-058 redujo el contexto de las sesiones, y los anexos `method-*.md` se leen cuando corresponde?

### Contexto
«Antes»: la línea base de la sección anterior. «Después»: sesiones iniciadas desde la instalación (2026-12-22T15:49Z) hasta el 2026-12-24T11:14:04Z.

| | Antes (32 sesiones, 3.010 turnos) | Después (23 sesiones, 1.811 turnos) |
|---|---|---|
| Contexto del primer turno (mediana) | 50.404 | 48.253 |
| Contexto medio por turno | 173 k | 175 k |
| Turnos con más de 150 k | 54 % | 58 % |

El primer turno bajó unos 2.150 tokens (4 %). El contexto del resto de la sesión no mejoró.

### Lectura de los anexos
Sesiones de «después» en las que se hizo la acción que exige el anexo, y si se leyó antes de la primera:

| Anexo | Acción | Leído antes | Leído después | No leído |
|---|---|---|---|---|
| `method-delegation.md` | lanzar un subagente | 3 | 1 | 14 de 18 |
| `method-session.md` | commit, push o escritura con `gh` | 11 | 1 | 7 de 19 |

De las 14 omisiones de delegación, 13 lanzaron un revisor (`pauta-revisor`) y la otra solo `web-fetch`. Hipótesis sin comprobar: el agente sigue el encargo de `/revisar-cambio` y no lee además el anexo. Queda en RQ-065.

### Límites
- Las dos ventanas tienen trabajos y proyectos distintos: no permite atribuir a las reglas los cambios del contexto medio.
- El contexto es un indicador indirecto; no se midió la velocidad.
- La lectura se detecta por el nombre del anexo en una llamada `Read` o `Bash` del agente principal (no en las de sus subagentes), igual que la acción; la escritura con git o `gh`, por el texto del comando.
- Sesiones abiertas antes de la instalación quedan fuera aunque siguieran después.
- El modelo también cambió. Las 32 sesiones de «antes» son 23 de `claude-sonnet-5-5`, 5 de `claude-sonnet-5-6` y 4 de `gpt-oss:20b`; las de «después», de `claude-sonnet-5-6`. La baja del primer turno tampoco se puede atribuir solo a las reglas: sin las de `gpt-oss`, la línea base da 50.641, así que la dirección se mantiene (cifra de la revisión).
- El script cuenta como lectura cualquier mención del anexo, también un `grep`. Contando solo `Read` sobre `standards/` o `cat`, `sed` y `head`, `method-delegation.md` queda sin leer en 15 de 18 sesiones; `method-session.md` no cambia.
- Como escritura con `gh` solo ve `gh pr` y `gh issue` con `create`, `edit`, `comment` o `close` (no `gh project`, `gh api` ni `gh pr merge`).

### Script
```python
import json,glob,os,re,collections,statistics as s
CUT,END='2026-12-22T15:49','2026-12-24T11:14:04'
def load(f):
    out=[]
    for line in open(f,errors='ignore'):
        try: e=json.loads(line)
        except ValueError: continue
        if e.get('timestamp','')<END: out.append(e)
    return out
def calls(events):
    for e in events:
        if e.get('type')!='assistant': continue
        for b in (e.get('message') or {}).get('content') or []:
            if isinstance(b,dict) and b.get('type')=='tool_use': yield b['name'],b.get('input',{})
WRITE=re.compile(r'(?:^|&&|;|\n)\s*(git (?:-C \S+ )?(?:commit|push)\b|gh (?:pr|issue) (?:create|edit|comment|close))')
first=[];turns=[];annex=collections.Counter()
for d in ('.claude-personal','.claude-udp'):
    for f in glob.glob(os.path.expanduser(f'~/{d}/projects/*/*.jsonl')):
        if 'scratchpad' in f: continue
        ev=load(f);ts=[e['timestamp'] for e in ev if e.get('timestamp')]
        if not ts or min(ts)<CUT: continue
        seen=None
        for e in ev:
            if e.get('type')!='assistant' or e.get('isSidechain'): continue
            u=e.get('message',{}).get('usage') or {}
            c=sum(u.get(k,0) or 0 for k in ('input_tokens','cache_read_input_tokens','cache_creation_input_tokens'))
            mid=e['message'].get('id')
            if not c or mid==seen: continue
            if seen is None: first.append(c)
            seen=mid;turns.append(c)
        read={};need={}
        for n,(name,i) in enumerate(calls(ev)):
            if name in ('Read','Bash'):
                for a in re.findall(r'method-[a-z-]+\.md',json.dumps(i)): read.setdefault(a,n)
            if name in ('Agent','Task'): need.setdefault('method-delegation.md',n)
            if name=='Bash' and WRITE.search(i.get('command','')): need.setdefault('method-session.md',n)
        for a,n in need.items():
            annex[a,'no leído' if a not in read else 'antes' if read[a]<=n else 'después']+=1
print(len(first),'sessions; first turn median',s.median(first))
print(len(turns),'turns; mean',round(s.mean(turns)),'over150k',round(100*sum(x>150000 for x in turns)/len(turns)))
for k,v in sorted(annex.items()): print(k,v)
```
