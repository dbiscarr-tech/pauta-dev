Rango: b4d69004a66a65d0934636103618dc3adeaf55b5..75b67aaeb7ac506ba415eed53d82098410a919ef

## 4. Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (Claude Sonnet 5.6, según el encargo; no revisé los `Co-Authored-By`).
- **Alcance:** solo `4a2cbb9..75b67aa`: `FULL_PUSH`, la negación de la forma corta, el retiro del control de `push.default`, sus tests, la spec, `method-autonomous.md` y `security.md`. Probé el hook con JSON y ejecuté los push solo contra un remoto bare local.
- **Resultado:** 1 hallazgo (0 altos, 1 medio, 0 bajos). **S12 está cerrado. S13 lo está para el push literal, pero su causa sigue abierta por otra vía (S16).**

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S16 · `agentes/claude-code/permisos/hooks/guard.mjs:381` La lectura «una clave sola» sigue aceptando una expansión que el shell parte, y con ella se crea un alias de git que `judgeGitCommand` (línea 404) no reconoce como push. Escenario confirmado en zsh y bash: `git config alias.p$(printf ' push')` pasa y escribe `alias.p=push`; después `git p origin HEAD:refs/heads/main` pasa y sube a `main` un commit sin revisar | Media | espera al dueño | Pendiente |

**Detalle de S16**
- El hook no opinó en ninguna de las dos líneas y el `main` del remoto local avanzó con ambos shells. Escrito sin disfraz, `git config alias.p push` sí se niega.
- El fallo es anterior a este commit: tiene la misma causa que S13. Lo reporto porque este cambio da S13 por «Corregido» y el daño es el mismo (`main` recibe algo sin revisar).
- `standards/security.md:49` dice que una escritura disfrazada «puede cambiar el repositorio remoto, no la rama». Con un alias eso no es cierto. El límite ya declarado en ese archivo cubre un alias que ya estaba en `~/.gitconfig`, no uno que el agente crea durante el modo.
- Es Media, así que la regla para parar no permite declararlo como límite sin el dueño.
- Propuesta, sin aplicar: que la clave sola se acepte únicamente si toda la línea es literal, sin `$` ni comillas invertidas. Hay que mirar el texto original, porque el analizador quita `$(…)` de la palabra. Una alternativa es negar en el modo los subcomandos de git que no estén en una lista conocida. Si se prefiere declararlo, hay que corregir la frase de `security.md`.

**Descartados**
- **S12 y los ajustes de git:** con `push.default=upstream`, `remote.origin.push` hacia `main` y `push.followTags`, el push completo solo creó `feat/x` y `main` no cambió. El caso con `symbolic-ref` lo cubre el test nuevo, que pasa.
- **Variantes del refspec:** se niegan un destino distinto, un tercer `:`, un segundo refspec hacia `main`, `+`, `--force`, el borrado (`:refs/…`), `main` como origen, `HEAD`, `git push` solo, otra línea detrás, `;` y `$(…)`.
- **`refs/heads/feat/../main`:** el hook lo deja pasar, pero `git check-ref-format` lo rechaza como nombre de ref.
- **Retiro del control de `push.default`:** no abre nada en el modo, porque la forma corta se niega siempre. Fuera del modo ese control no se aplicaba.
- **Expresión regular lenta:** una línea de unos 60 000 caracteres se resolvió (negada) en 36 ms.
- **`cd` o `-C` hacia otro repositorio, `pushurl`, `insteadOf` y hooks de git:** ya estaban declarados sobre `WORK_BRANCH_PUSH`, y este cambio no los empeora.
- **Tests:** `node --test src/claude-permissions.test.ts`, 21 de 21. No corrí `npm run check` completo.

**Aprobación**

`verificar-aprobacion.mjs verificar "si" --sesion 0de5b645-bead-4bbe-bd7f-ae6533947d51 --uuid de4882cf-dc65-44f4-b16d-fed8b249a455`: salida 0. Mensaje completo:

> verificado (2026-12-27T12:23:56.621Z); lee el mensaje y confirma que aprueba:
> «si»

Se lee como aprobación. El script no muestra a qué respondía ese «si», así que no pude comprobar el alcance que le da `design.md` (push con destino completo y esta revisión). No cubre S16. Las demás aprobaciones no las volví a ejecutar.

**Anexos leídos**
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md`
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`
- No leí `method-unattended.md`.

**Notas**
- No encontré en lo leído instrucciones ajenas a la revisión.
- El repositorio quedó sin cambios (`git status` limpio). La prueba se repite con `node /private/tmp/claude-502/s/717096189887/scratchpad/s16.mjs`, que crea su propio remoto local en esa carpeta.
