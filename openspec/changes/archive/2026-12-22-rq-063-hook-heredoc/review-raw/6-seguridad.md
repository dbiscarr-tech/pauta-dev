Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..b9b97a2b9c7e2d2a96ddd0d547fc28a4e9786358

**Modelo que responde:** `claude-opus-5-6`. **Modo sin pausas:** no activo.

**Alcance:** solo `cc880c0..b9b97a2` (b86ebdf y documentos). Comparé el hook con el de `main` (99dc48c) y con bash 3.2.57 y zsh, usando `echo` en lugar de la orden. bash 5 no está probado.

**Conclusión**
- **(1) Nada menos estricto que `main`:** se cumple en todo lo probado. Fueron unos 11,8 millones de líneas al azar (al menos 3 millones distintas), con `<<` partido, `<( )`, comillas y `git push --force`. Hubo 0 decisiones menos estrictas, 0 diferencias en las órdenes leídas y 0 fallos.
- **(2) Cierre de los hallazgos:**
  - **C8: cerrado.** Las cuatro formas del hallazgo vuelven a dar `deny`; también `<\⏎\⏎<E rm -rf zz`.
  - **S8: cerrado** en todas las formas reportadas y en variantes: subshell o llaves dentro de `<( )`, y cierre en otra línea. Queda la forma rebuscada S13.
  - **S9: cerrado en los casos reportados, no del todo.** Quedan S11 y S12, solo en bash 3.2.
- Ninguno de los tres hallazgos es una regresión: `main` tampoco opina en esos casos.

**Resultado:** 3 hallazgos (1 medio, 2 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S11 · `agentes/claude-code/permisos/hooks/guard.mjs:183` La exención de `$( )` puesto directamente entre comillas dobles (`directlyQuoted`) no es segura en bash 3.2: un `)` sin pareja en el cuerpo seguido de una `"` suelta corta la sustitución y bash ejecuta el resto del cuerpo. Escenario (verificado): `git commit -m "$(cat <<'EOF'⏎1) pantalla de 5" ok⏎rm -rf zz⏎EOF⏎)"` → hook sin opinión; bash 3.2 ejecuta la línea del medio, zsh no. Igual con `1) uno⏎2) pantalla de 5"`. No ocurre con `1) "uno" dos` ni con la `"` suelta antes del `)`. Contradice la excepción de `design.md` («salvo en el `$( )` puesto directamente entre comillas dobles») y lo que afirmó S9 («No ocurre dentro de comillas dobles»). **Probabilidad de aparecer sin querer: baja**, porque pide a la vez un `)` sin pareja y una `"` desparejada después, pero en la forma más usada para mensajes de commit; nula en zsh. Opciones: declararlo como límite y corregir la frase de `design.md`, o dudar en ese contexto cuando el cuerpo lleva un `)` sin pareja y alguna `"` (esto último no lo probé; habría que repetir la medición sobre comandos reales) | Media | espera al dueño | Pendiente |
| S12 · `agentes/claude-code/permisos/hooks/guard.mjs:186` La cuenta de paréntesis mira las comillas abiertas línea por línea, pero bash las arrastra entre líneas: un `(` que bash ve entre comillas se cuenta y tapa el `)` que cierra. Escenario (verificado): `x=$(cat <<'E'⏎it's one step⏎(see the doc⏎that isn't done)⏎rm -rf zz⏎E⏎)` → hook sin opinión; bash 3.2 ejecuta, zsh no. **Probabilidad: baja**; pide dos apóstrofos en líneas distintas con un paréntesis que cruza líneas, sin comillas dobles alrededor. Opciones: declararlo como límite, o recordar la comilla abierta durante todo el cuerpo en vez de por línea. Probé esto último en una copia y pregunta en los dos casos en que lo probé, pero no medí las preguntas de más | Baja | espera al dueño | Pendiente |
| S13 · `agentes/claude-code/permisos/hooks/guard.mjs:219` Un `<(` partido por una continuación no se reconoce como sustitución de proceso, porque solo se mira el carácter anterior al `(`. Escenario (verificado): `cat <\⏎(cat <<'E')⏎rm -rf zz⏎E` → hook sin opinión; bash 3.2 ejecuta, zsh no. **Probabilidad: casi nula**; nadie parte ahí la línea. Propuesta: tratarlo como límite, según la decisión del dueño sobre formas rebuscadas | Baja | espera al dueño | Pendiente |

**Propuesta según la regla del dueño** (las formas nuevas rebuscadas se declaran como límite): S12 y S13 encajan. S11 merece su decisión expresa, porque no es una forma rara sino una excepción escrita en `design.md` que resulta falsa. La viñeta de `standards/security.md:48` ya dice que la lista no es exhaustiva, pero no nombra el cierre anticipado por un `)` del cuerpo.

**Para confirmar con el dueño (no es un hallazgo)**
- Las decisiones de C8, S8, S9 y S10 citan «so», leído como «sí». Es una interpretación de la sesión.
- En C8, S8 y S9 solo agrega preguntas o restaura negaciones. En S10 acepta un límite.
- Las anotaciones no traen sesión ni uuid, así que no pude correr `verificar-aprobacion.mjs`: quedan «sin verificar». Conviene que lo confirme en un mensaje propio.

**Descartados**
- `<<` partido dentro de `"$( … )"`: pregunta, y ningún shell ejecutó.
- `(cat <<'E'⏎1) a…)`, `"$( (cat <<'E' …) )"` y `"${u:-$(cat <<'E' …)}"` con `1) b`: sin opinión, y ningún shell ejecuta.
- Preguntas de más, por ejemplo `x=$( (cat <<'E'⏎1) b…) )` o `case … a) ;;` en el cuerpo: solo agregan una confirmación.
- S10 (`x=( … <<EOF`): límite ya nombrado en el estándar.
- Credenciales, push a `main`, merge delegado y dependencias nuevas: el diff no los toca.

**Comprobaciones:** `src/claude-permissions.test.ts`, 8 de 8 en verde. No corrí el `check` completo ni repetí la medición sobre comandos reales. Contraste con shells: unos 12 000 cuerpos naturales sin opinión del hook en 11 plantillas, que dieron 2 casos de S12. Otra tanda, solo con `"$(cat <<'EOF' …)"` y cuerpos con comillas y paréntesis, dio 183 casos de S11.

**Estado del repositorio:** no edité nada. Durante la revisión apareció sin commitear `openspec/changes/rq-063-hook-heredoc/review-raw/5-codigo.md`; no es mío. Mis temporales siguen en `/private/tmp/claude-502/s/338340346858/scratchpad/sec3`: el hook negó su borrado recursivo y no lo rodeé.

**Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`. Contexto: `design.md` completo, `review.md`, lo cambiado del delta y la viñeta del hook en `standards/security.md`.
