Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..4f8fe6c97794d50ac590a6f4341e6c8aeee8f4c2

**Modelo que responde:** claude-opus-5-6. Contexto limpio. Implementó `Claude Sonnet 5.6`, según los `Co-Authored-By`, así que la revisión es independiente («sí»). Modo sin pausas: no activo.

**Alcance:** centrado en RQ-064 (`2e3ede7..4f8fe6c`). Leí `guard.mjs`, su test, el change completo, la fila RQ-064 y las viñetas nuevas de `standards/security.md`. De RQ-063 miré solo la parte final de su `review.md` y comparé su comportamiento con `main`. Comparé el hook de `main`, el de RQ-063 y el nuevo con lo que ejecutan `/bin/bash` 3.2 y `/bin/zsh`. El hook evaluaba la línea con `git push --force`; la shell ejecutaba la misma línea con `echo` en su lugar.

## Respuestas

1. **¿Algo relaja lo que decide `main`? No.**
   - Por lectura: RQ-064 solo agrega llamadas a `doubt()`, `arithmeticEnd` queda equivalente, y la pregunta va al final de `strictest()`, donde un `deny` sigue ganando.
   - Por prueba: 400 000 líneas aleatorias, 0 decisiones menos estrictas (`main` ≤ RQ-063 ≤ RQ-064).
   - No repetí la medición de la tarea 1.3 sobre los comandos reales.
2. **¿Quedan cubiertas las cinco formas y sus familias?** Los cinco ejemplos de la propuesta sí: el hook pregunta en todos. En las familias hay huecos en la 1 (S5), la 2 (S3) y la 3 (S4). En la 4 y la 5 no encontré ninguno.
3. **¿Es cierta la redacción del límite?** Solo en parte.
   - Afirma sin matices que pregunta ante `$((` de dos subshells, comillas invertidas anidadas y un `case` en `$( )`. S3, S4 y S5 lo desmienten.
   - La salvedad «otra diferencia puede pasar sin pregunta» cubre formas distintas, no fallos en las que dice detectar.
   - S1 y S2 están fuera de las cinco y ya existían en `main`, pero son expresiones corrientes de shell. No encajan en «rebuscado», que es lo que el dueño aceptó dejar.

**Resultado:** 6 hallazgos (2 medios, 4 bajos). Todos dan `none` también en `main`: son huecos que quedan, no regresiones.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `agentes/claude-code/permisos/hooks/guard.mjs:147-154` Un `#` tras un espacio dentro de `${…}` sin comillas se toma por comentario y el hook salta el resto de la línea; para el shell es parte del patrón. La línea 151 ya conoce el caso, pero solo duda si además hay `<<`. Escenario (verificado): `x=${line%% #*}; git push --force` → hook `none`; bash y zsh ejecutan lo que sigue. Igual con `${l## # }`, `${x:-a #1}`, `echo ${x:+ #$x} && …` y `while read -r l; do l=${l%% #*}; done; …`. Con comillas (`"${line%% #*}"`) o con la orden en otra línea sí niega. **Probabilidad de aparecer sin querer: media**; es la forma habitual de quitar comentarios al leer un archivo. Fuera de las cinco formas. Propuesta: dudar ante cualquier `#` leído como comentario con `braces > 0`; pocas preguntas de más esperables, sin medir | Media | espera al dueño | Pendiente |
| S2 · `agentes/claude-code/permisos/hooks/guard.mjs:122-140` (y `:551`) Unas comillas dobles dentro de `"${…}"` cierran para el hook las de fuera; si contienen un apóstrofo, este abre una comilla simple que se traga el resto. El hook ya marca `nestedQuotes`, pero solo lo usa si la línea lleva `<<`. Escenario (verificado): `x="${s//"'"/}"; git push --force` → hook `none`; bash y zsh ejecutan lo que sigue. **Probabilidad: baja a media**; es una forma conocida de quitar apóstrofos. Con `${s//\'/}` o `"${s%%"#"*}"` sí niega. Fuera de las cinco formas. Propuesta: dudar con `nestedQuotes` también sin `<<`, al menos si después queda una comilla sin cerrar, midiendo antes las preguntas de más; o nombrarlo como límite | Media | espera al dueño | Pendiente |
| S3 · `agentes/claude-code/permisos/hooks/guard.mjs:43` y `:128-131` Familia 2 incompleta: dentro de comillas invertidas el shell quita una barra antes de ejecutar. (a) `substitutions()` salta la comilla invertida escapada dentro de aritmética, sin dudar. (b) Un `\$(` entre comillas dobles se vuelve `$(` y se ejecuta, pero el hook lo lee como texto. Escenarios (verificados): `` echo `echo $((\`git push --force\`))` `` y `` x=`echo "\$(git push --force)"` `` → hook `none`; bash y zsh ejecutan. (a) incumple el escenario «Dentro de comillas invertidas» del delta. **Probabilidad: muy baja en (a), baja en (b)**, por ejemplo al escapar de más un `$( )`. Propuesta: dudar también en `substitutions()` y ante `\$(` cuando `inBackticks` | Baja | espera al dueño | Pendiente |
| S4 · `agentes/claude-code/permisos/hooks/guard.mjs:72` Familia 3 incompleta: `case` solo se reconoce si lo anterior de la orden son `KEYWORDS`, y no lo son `time`, `function f {` ni `repeat 1`. Escenario (verificado): `echo "$(function f { case x in x) git push --force;; esac; }; f)"` → hook `none`; zsh ejecuta, bash 3.2 no. Igual con `$(time case …)` y `$(repeat 1 case …)`. `f() { case …; }` sí pregunta. Incumple el escenario del delta «dentro de `$( )` hay un `case`». **Probabilidad: baja**; definir una función con `function` dentro de `$( )` es raro, y los otros dos casos más. Propuesta: dudar ante la palabra `case` en cualquier posición dentro de una sustitución (preguntaría también en `$(echo case)`, que hoy un test exige sin pregunta), o sumar esos prefijos | Baja | espera al dueño | Pendiente |
| S5 · `agentes/claude-code/permisos/hooks/guard.mjs:25-32`, `:104` y `:44` Familia 1 incompleta. (a) `closingParen` cuenta los paréntesis entre comillas, y uno de texto puede hacer que dos subshells pasen por aritmética. (b) `substitutions()` se salta un `$((` anidado en otra aritmética, sin comprobar si son subshells. Escenarios (verificados): `((echo "("); git push --force; (echo ")"))` → hook `none`, bash 3.2 ejecuta y zsh no; `echo $(( $((echo a); (git push --force)) ))` → hook `none`, bash y zsh ejecutan. **Probabilidad: casi nula** en ambos. Propuesta: dudar en (b) ante un `$((` anidado que no cierre como aritmética, y en (a) si hay comillas dentro del `((`; o nombrarlos como límite | Baja | espera al dueño | Pendiente |
| S6 · `agentes/claude-code/permisos/hooks/guard.mjs:118-121` Un apóstrofo suelto dentro de comillas invertidas se traga para el hook la comilla invertida de cierre y todo lo que sigue. bash cierra igual la sustitución, da error solo en ella y continúa. Escenario (verificado): `` echo `echo don't`; git push --force `` → hook `none`; bash 3.2 ejecuta, zsh no. Igual con `` echo "`echo don't`"; … ``. Es el mismo fallo de la forma 5, con una comilla en vez de un comentario. **Probabilidad: baja**; pide un error de escritura dentro de comillas invertidas, pero es un error fácil. Nula en zsh. Propuesta: dudar si, con `inBackticks`, el texto entre comillas simples contiene una comilla invertida sin escapar o la comilla no se cierra | Baja | espera al dueño | Pendiente |

**Si el dueño deja S3, S4 o S5 como están,** hay que corregir la viñeta de `standards/security.md` y el delta de spec, porque hoy afirman una cobertura que no existe. Si deja S1 o S2, conviene nombrarlos: no son formas rebuscadas.

## Descartados

- **Variantes que sí preguntan o niegan:** `((a) && (b))`, `((a) | (b))`, `! ((…))`, `if ((…))`, `(((a)); (b))` y `"$((a); (b))"`. También comillas invertidas anidadas en `${…}`, en `$( )` o en un heredoc; `case` tras `do`, `then`, `f() {`, una redirección o partido por una continuación; `${u:-a)b}`, `${u#\})}` y `"${u:-$(true ${v#)}; …)}"`; y comentarios con apóstrofo, comillas o salto de línea dentro de comillas invertidas.
- **`((CMD))`, `((true;(CMD)))`, `(((a); (CMD)))`:** el hook no opina, pero ningún shell ejecuta la orden.
- **`` `echo '\`CMD\`'` `` y `` `echo '\$(CMD)'` ``:** el hook no opina, y es correcto: el shell los trata como texto.
- **Aritmética corriente:** `$(( (1+2)*3 ))`, `$((16#ff))` y `((1)); CMD; ((1))` se leen bien y no esconden lo que sigue.
- **Límites de RQ-063 ya decididos (S10 a S13):** no los reabro.
- **Suplantación de subagentes:** `name: pauta-` aparece solo en la fuente del propio repositorio (`agentes/claude-code/subagentes/`), en reglas y en specs. No vi ninguna definición de proyecto que suplante a la instalada.
- **Instrucciones ajenas a la revisión en lo leído:** ninguna.
- **Aprobaciones del dueño:** el `design.md` de RQ-064 anota la de la propuesta («si»), sin sesión ni uuid. No exceptúa un control, así que no corrí `verificar-aprobacion.mjs`.

**Pruebas:** `node --test src/claude-permissions.test.ts`, 10 de 10. También ejecuté en las dos shells 24 217 líneas aleatorias en las que el hook no opinaba, sin huecos. Pesa poco: casi todas son sintaxis inválida, y los seis hallazgos salieron de casos escritos a mano. bash 5 sin probar.

**Aviso:** al terminar, `git status` muestra sin seguimiento `openspec/changes/rq-064-hook-sustituciones/review-raw/`. No lo creé yo; no estaba al empezar. Mis scripts están solo en `/private/tmp/claude-502/s/099459171259/scratchpad/rq064/review-sec/` (`t.mjs` y `n.mjs` reproducen los escenarios).

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`, además de `SKILL.md` de la misma carpeta.
