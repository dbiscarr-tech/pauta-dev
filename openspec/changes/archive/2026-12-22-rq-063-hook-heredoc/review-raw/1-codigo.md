Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..c97dc5341609893f6616119a55f97b1f916311f5

**Modelo que responde:** `claude-sonnet-5-6`. **Independiente:** sí (contexto limpio). **Modo sin pausas:** no activo.

**Alcance:** `agentes/claude-code/permisos/hooks/guard.mjs`, `src/claude-permissions.test.ts`, `standards/security.md` y los artefactos del change contra la fila RQ-063. Único llamador de `commandsOf`: `decide()`. `node --test` de `claude-permissions.test.ts` y `content.test.ts`: 72/72. Las formas dudosas se probaron con `echo` en bash 3.2 y zsh, y el hook viejo y el nuevo solo recibieron el texto con `rm -rf` (no se ejecutó). No corrí `npm run check` completo ni `openspec validate`.

**Resultado:** 7 hallazgos (3 Alta, 1 Baja, 3 Info).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `agentes/claude-code/permisos/hooks/guard.mjs:124,186` `<<` dentro de `${…}` con comillas anidadas no se marca: las llaves dentro de `"…"` no se cuentan. Escenario (verificado): `echo "${x:-"<<E "}"`, línea `rm -rf …`, línea `E`. El hook no opina; bash y zsh ejecutan la línea del medio. El hook toma `<<E ` como apertura fuera de comillas y lee el `rm` como cuerpo. Incumple el escenario del delta «`<<` dentro de `${…}`» | Alta | espera al dueño | Pendiente |
| C2 · `guard.mjs:141-145` Un heredoc dentro de comillas invertidas con una línea del cuerpo que lleva otra comilla invertida no se marca: el shell cierra la sustitución antes de leer el cuerpo. Escenario (verificado): ``x=`cat <<'EOF'``, línea ``a`; rm -rf …``, línea `EOF`. El hook no opina; bash y zsh ejecutan el `rm`. También con ``EOF`; rm -rf …`` como primera línea del cuerpo. Sin comillas en el delimitador (`<<EOF`), el caso que probé sí pregunta | Alta | espera al dueño | Pendiente |
| C3 · `guard.mjs:141-153` Dentro de `$( )`, una línea «EOF );» (delimitador, espacio y paréntesis) no cuenta como «parecida»: solo se miran `trim()===delimiter` y el prefijo `EOF)`. Escenario (verificado en bash 3.2, con y sin comillas): `x=$(cat <<'EOF'`, línea `EOF ); rm -rf …`, línea `EOF`, línea `)`. El hook no opina y bash ejecuta; zsh no. En bash 5 no está probado. El delta pide preguntar ante una línea que solo se le parece | Alta | espera al dueño | Pendiente |
| C4 · `openspec/changes/rq-063-hook-heredoc/tasks.md` (3.4) El tipo «metodología o contenido» pide probar con `ia_dev setup` y `doctor` en un home desechable (`method-change-types.md`), y la evidencia solo prueba el hook contra bash y zsh. Escenario: la tarea queda marcada sin esa verificación del punto 4 | Baja | delegable | Pendiente |
| C5 · `standards/security.md:48` La viñeta nueva no tiene ancla en `src/content.test.ts`, aunque `design.md` (Estándares) dice que se verifica con esas anclas. Escenario: se borra la viñeta y `npm run check` sigue verde. Además, con C1 a C3 la viñeta promete más de lo que el hook hace | Info | delegable | Pendiente |
| C6 · `src/claude-permissions.test.ts:442-462` Ningún caso dudoso cubre la rama `guard.mjs:149` (cierre `EOF)` con sangría dentro de `$( )`). Escenario: se quita esa línea y los casos listados siguen preguntando o sin opinar igual (por lectura del código, sin mutación ejecutada) | Info | delegable | Pendiente |
| C7 · `guard.mjs:188` `design.md` dice que las palabras sueltas `{`, `[` y `[[` no cuentan, pero el código cuenta todo `[` y el contador no se reinicia al acabar la orden. Escenario (verificado): `echo [ ; cat <<EOF` … `EOF` pregunta. Solo agrega preguntas | Info | delegable | Pendiente |

**Nota sobre C1 a C3:** no son regresiones (el hook de `99dc48c` tampoco opina), pero son huecos de la clase que RQ-063 quiere cerrar. Por eso quedan como «espera al dueño»: hay que decidir si se cierran en este change o se declaran como límite. Posibles direcciones, que no probé: marcar duda ante `<<` después de un `${` abierto dentro de comillas dobles; ante una comilla invertida en el cuerpo de un heredoc que está dentro de comillas invertidas; y, dentro de `$( )`, ante cualquier línea del cuerpo que empiece por el delimitador.

**Descartados:**
- «Solo puede preguntar o negar más»: se cumple por construcción. La lectura de comandos no cambia y la duda va al final de `strictest()`, así que un `deny` se mantiene. `WORK_PUSH` no cambió.
- `cat <<EOF \` seguido de `> archivo` pregunta (verificado). Es una forma poco habitual, y el delta solo exime el heredoc corriente.
- `${u:-"<<E "}` sin comillas exteriores, `$[1<<2]`, `let a <<E` y `<<` en aritmética, en comentarios o dentro de comillas simples: se comportan como se espera (parte por prueba, parte por lectura del código).
- `$"<<E"`: ni el hook ni el shell abren heredoc.
- La cabecera del hook sigue dentro de las líneas que comprueba `content.test.ts:908`, y los tests pasan.
- No hay dependencias nuevas ni pantallas.

**Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md`, `method-change-types.md`.
