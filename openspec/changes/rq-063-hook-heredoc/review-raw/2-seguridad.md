Rango: 99dc48c0ab9ec0afebbf7fcab2940d4c5c75971d..c97dc5341609893f6616119a55f97b1f916311f5

**Modelo que responde:** `claude-opus-5-6`. **Independiente:** sí (contexto limpio y otro modelo).

**Resultado:** 7 hallazgos (6 medios, 1 bajo). Ninguna relajación respecto de `main`: 400 000 líneas aleatorias comparadas, 0 menos estrictas. Probado con bash 3.2.57 y zsh 5.9; bash 5 sin probar.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `guard.mjs:135` Dentro de comillas invertidas el shell busca primero la comilla de cierre y el hook lee más allá. Escenario: ``x=`cat <<'E'⏎a`⏎echo MARK⏎E`` → `none`; bash y zsh ejecutan. | Media | espera al dueño | Pendiente |
| S2 · `guard.mjs:148` Dentro de `$( )`, `E)` se da por cierre seguro y zsh no cierra ahí. Escenario: `x=$(cat <<'E'⏎E)⏎'⏎E⏎)⏎echo MARK⏎# '` → `none`; zsh ejecuta. | Media | espera al dueño | Pendiente |
| S3 · `guard.mjs:96` Una `${` abierta dentro de comillas dobles no se cuenta y un `<<` de texto pasa por heredoc. Escenario: `: "${u:-" <<E "}"⏎echo MARK⏎E` → `none`; bash y zsh ejecutan. | Media | espera al dueño | Pendiente |
| S4 · `guard.mjs:133` Un salto de línea dentro de `${…}` después de `<<` mueve el inicio del cuerpo. Escenario: `cat <<'E' ${u:-⏎E⏎}⏎'⏎E⏎echo MARK⏎# '` → `none`; bash y zsh ejecutan. | Media | espera al dueño | Pendiente |
| S5 · `guard.mjs:113` Un `#` que para el shell no es comentario oculta el heredoc que sigue. Escenario: `cat ${u:- #} <<'E'⏎'⏎E⏎echo MARK⏎# '` → `none`; bash y zsh ejecutan. Igual con `<(true)#`. | Media | espera al dueño | Pendiente |
| S6 · `guard.mjs:167` Un `<<` partido por una continuación de línea no se detecta. Escenario: `cat <\⏎<'E'⏎'⏎E⏎echo MARK⏎# '` → `none`; bash ejecuta. | Media | espera al dueño | Pendiente |
| S7 · `standards/security.md:49` La viñeta nueva y el `design.md` no dicen que la regla solo vale cuando el hook reconoce el `<<`; S1 a S6 no figuran como límite. Escenario: quien la lee cree que pregunta ante todo heredoc no corriente. | Baja | espera al dueño | Pendiente |

**Fuera de alcance (no dependen del heredoc; iguales en `main`; `none`):** subshells anidados `((echo a); (echo MARK))`; comillas invertidas anidadas; `case` dentro de `$( )` (zsh); paréntesis dentro de `${…}` en una sustitución (zsh).

**Descartados:** `WORK_PUSH` antes de la duda (no admite saltos ni `<<`); la pregunta nueva no tapa un `deny`; sin dependencias, credenciales ni excepciones a un control.

**Anexos leídos:** `criterios-seguridad.md`, `plantilla-review.md`.

Informe resumido por la sesión: el texto de cada fila es una versión corta; severidad y clasificación, las del revisor.
