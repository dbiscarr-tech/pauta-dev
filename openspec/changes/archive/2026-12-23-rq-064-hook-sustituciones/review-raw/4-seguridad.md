Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..9bc10efea9a6a3d7768cbb3fd9cca6d281b26bc3

## Revisión de seguridad (segunda ronda)

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-22.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (`claude-sonnet-5-6`), según los `Co-Authored-By`.
- **Modo sin pausas:** no activo.
- **Alcance:** correcciones `4f8fe6c..9bc10ef` en `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs`, sus tests, el delta y la viñeta de `standards/security.md`. No repetí lo ya revisado de RQ-063.
- **Resultado:** 4 hallazgos (0 altos, 1 medio, 2 bajos, 1 informativo). Ninguna relajación. Ninguno es una regresión: los huecos ya existían en `main`.

**Respuestas**
1. **¿Algo relaja `main` o `4f8fe6c`? No.**
   - Por lectura: las correcciones solo suman `doubt()` o amplían su condición. No cambian qué se lee como comando, y la pregunta sigue al final de `strictest()`.
   - Por prueba: unas 1,66 millones de líneas aleatorias generadas (con repeticiones), comparando los tres hooks; 0 menos estrictas.
2. **¿Quedan cerrados S1 a S6?** Los escenarios de S1 a S6 que repetí (16 líneas) ahora preguntan.
   - S3, S5 y S6: no encontré variantes abiertas que un shell ejecute.
   - S1: cerrado para `${…}`. El mismo fallo sigue en `[[ … ]]` (S7).
   - S2: cerrado para el apóstrofo, pero no para un `(` (S8).
   - S4: quedan prefijos raros de zsh (S9).
3. **¿Es cierta la redacción?** La del límite sí en lo general: dice que la lista no es exhaustiva y que el modo de permisos sigue detrás. El delta promete de más en `case` (S9) y en un caso inocuo (S10).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S7 · `agentes/claude-code/permisos/hooks/guard.mjs:169-176` Dentro de `[[ … ]]`, un `#` justo después de `(`, `)`, un `\|` o un espacio se toma por comentario y el hook salta el resto de la línea; para el shell es parte del patrón. La línea 173 ya conoce los corchetes, pero solo duda si además hay `<<`. Escenario (verificado): `while read -r l; do [[ $l =~ ^[[:space:]]*(#\|$) ]] && continue; done < /dev/null; git push --force` → hook `none`; bash 3.2 y zsh ejecutan lo que sigue. Igual con `[[ $l =~ ^(#\|$) ]] && …`, `[[ $l =~ (^\|[[:space:]])# ]]; …` y `[[ $x =~ ^(//\|#) ]]; …`; con `[[ $l == (#*\|) ]]` y `case a in (#*) …` solo zsh. Con el patrón entre comillas o la orden en otra línea no hay hueco. **Probabilidad de aparecer sin querer: media**: es la forma habitual de saltar comentarios y líneas vacías, pariente directa de S1, así que no la llamaría rebuscada. Propuesta: en la línea 173, dudar con `brackets > 0` sin exigir `<<`. En una copia temporal cerró las tres formas con `[[` que probé y no preguntó en 5 líneas corrientes; no cierra `case a in (#*)` (probabilidad baja, solo zsh). Falta medir las preguntas de más sobre comandos reales | Media | espera al dueño | Pendiente |
| S8 · `agentes/claude-code/permisos/hooks/guard.mjs:576` La corrección de S2 solo duda si la línea lleva `'`, `#` o `<<`, pero un `(` entre comillas anidadas, dentro de `$( )`, también desvía la lectura: el hook lo cuenta como paréntesis abierto, no ve el cierre de `$( )` y toma lo que sigue como texto entre comillas. Escenario (verificado): `x="$(basename "${f%%"("*}")"; git push --force` → hook `none`; bash y zsh ejecutan. Igual con `"$(echo "${s//"("/}")"` y con la orden en la línea siguiente. Fuera de `$( )`, con `$( )` sin comillas externas o con `(` y `)` equilibrados, sí niega. **Probabilidad: baja**: pide quitar un `(` con comillas anidadas dentro de otra sustitución entre comillas. Propuesta: agregar `(` a la condición solo si la medición da pocas preguntas de más (toda línea con `$( )` lleva un `(`), o nombrarlo como límite | Baja | espera al dueño | Pendiente |
| S9 · `agentes/claude-code/permisos/hooks/guard.mjs:89-90` y `:291`; delta «Un `)` que puede no cerrar la sustitución» El delta dice que todo `case` dentro de `$( )` pregunta, y no es cierto con otros prefijos de zsh. Escenario (verificado): `echo "$(coproc case x in x) git push --force;; esac)"` → hook `none`; zsh ejecuta, bash 3.2 no. Igual con `if [[ a == a ]] case …`, `until [[ … ]] case …`, `{ … } always { case … }` y `for ((…)) case …` (o `for ((…)) { case … }`). La forma corriente `for ((…)); do case …` sí pregunta. **Probabilidad: casi nula**: son formas cortas de zsh que casi nadie escribe dentro de `$( )`. Propuesta, según el criterio del dueño: declararlo como límite y ajustar el delta y la viñeta a «un `case` al comienzo de una orden o tras los prefijos nombrados» | Baja | espera al dueño | Pendiente |
| S10 · `openspec/changes/rq-064-hook-sustituciones/specs/agent-permissions/spec.md:11-12` El delta dice que dentro de comillas invertidas «otra comilla invertida escapada» pregunta siempre. Escenario (verificado): `` echo `echo '\`git push --force\`'` `` → hook `none`. Es inocuo: el shell la trata como texto y no ejecuta nada. **Probabilidad: baja, y sin daño.** Propuesta: precisar «escapada fuera de comillas simples» en el delta, o dejarlo | Info | espera al dueño | Pendiente |

**Descartados**
- **Aritmética entre comillas con `#`:** `echo "$(( #x ))"; git push --force` y `"$(( # ))"` → hook `none`; solo zsh ejecuta. Probabilidad casi nula (es la sintaxis de zsh para el código de un carácter). No abro fila; se puede sumar al límite si se edita la viñeta.
- **Patrón sin comillas en `grep`:** `echo a | grep -E ^(#|a); …` → hook `none`; zsh continúa tras el patrón, bash da error de sintaxis. Es un error de escritura, probabilidad baja; misma causa que S7, pero su propuesta no lo cubre.
- **`((CMD))`, `(((CMD)))`, `((echo;CMD))`:** el hook no opina, pero ningún shell ejecuta la orden.
- **Comillas invertidas con otros cierres faltantes** (`"`, `${`, `$(`, `$((`, `$[`, `<(`): el hook sigue viendo la orden y niega.
- **`` `echo '\\`; CMD; echo '` ``:** la excepción de `hidesBacktick` para la comilla escapada no abre hueco; ningún shell ejecuta la orden.
- **Comillas anidadas con `)`, `{`, `}`, `$`, `;` o `` ` ``:** el hook niega bien. Con `"\"` no opina, y ningún shell ejecuta.
- **Suplantación de subagentes:** `name: pauta-` aparece solo en la fuente del repositorio, reglas, specs y revisiones; ninguna definición de proyecto suplanta a la instalada.
- **Aprobaciones del dueño:** el «si» del `design.md` no omite un control ni activa un modo; no corrí `verificar-aprobacion.mjs`.
- **Instrucciones ajenas en lo leído:** ninguna.

**Pruebas:** `node --test src/claude-permissions.test.ts`, 10 de 10. Unos 200 casos escritos a mano, con `echo` en bash 3.2.57 y zsh 5.9 en lugar de la orden real. Además ejecuté en ambos shells unas 50 000 líneas aleatorias en las que el hook no opinaba: los huecos que listó son todos de la familia de S7. bash 5 sin probar. No repetí la medición sobre comandos reales (29 358 comandos, 1 pregunta nueva): es dato de `tasks.md`.

**Aviso:** `git status` muestra sin seguimiento `openspec/changes/rq-064-hook-sustituciones/review-raw/3-codigo.md`. No lo creé yo, no estaba al empezar y no lo leí. Mis scripts están en `/private/tmp/claude-502/s/099459171259/scratchpad/rq064/review-sec2/` (`cases.mjs`, `more.mjs`, `fuzz.mjs` y `alt-t.mjs` reproducen lo anterior).

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md`, `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md` y «Reglas» de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/SKILL.md`. De «Agentes de código» de `standards/security.md` leí las viñetas de modo de permisos, heredoc y sustituciones, no la sección entera. Del `review.md` archivado de RQ-063 no leí nada.
