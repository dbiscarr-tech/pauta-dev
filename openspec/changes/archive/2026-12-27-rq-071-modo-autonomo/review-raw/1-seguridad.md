Rango: b4d69004a66a65d0934636103618dc3adeaf55b5..d2b0fce079691d1aa6b38e25ac72676d6cd3e926

## Revisión de seguridad

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** no activado.
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los cinco commits.
- **Alcance:**
  - Leí el diff completo, incluidos los tests, las specs del change, las reglas y los dos CI. De `guard.mjs` leí desde la línea 300; del parser anterior, que el diff no toca, no hice una lectura completa.
  - Ejecuté la versión anterior y la nueva de `guard.mjs` con unas 37 líneas de comando, con y sin `PAUTA_AUTONOMO`, y variantes de la respuesta de un `gh` simulado.
  - Probé los push en repositorios git locales temporales. No hice llamadas reales a GitHub ni abrí una sesión real de Claude Code.
  - `node --test src/claude-permissions.test.ts`: 18 de 18.
- **Resultado:** 7 hallazgos (0 altos, 4 medios, 3 bajos). Con la línea literal no conseguí un merge a `main`. Sí se debilitó un control existente (S1).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `agentes/claude-code/permisos/hooks/guard.mjs:543` El retorno temprano por `PAUTA_AUTONOMO=` va antes de `judgeGit`, `judgeRm` y `judgeFind`, y convierte un «deny» en «ask» fuera del modo. Escenario confirmado, sin la variable en la sesión: `PAUTA_AUTONOMO=1 git push --force origin main`, `PAUTA_AUTONOMO=0 git push origin +main`, `env PAUTA_AUTONOMO=1 git push --mirror origin`, `PAUTA_AUTONOMO=1 rm -rf /x` y `rm -rf /x PAUTA_AUTONOMO=1` daban «deny» en la base y ahora dan «ask». Un clic aprueba un push forzado a `main`, con un motivo que solo habla del modo autónomo. Contradice «un `deny` anterior sigue ganando a estas preguntas» (`standards/security.md`) y «sin ella la política no cambia» (spec). Propuesta: combinar la pregunta con el juicio del programa mediante `strictest`, y agregar un test. | Media | espera al dueño | Pendiente |
| S2 · `agentes/claude-code/permisos/hooks/guard.mjs:630` Basta un check exitoso cualquiera; el hook no exige que sea el del CI. Escenario: un proyecto cuyo CI aún corre solo en PR a `main` y que tiene Vercel. Un PR a `integracion` recibe solo el estado `Vercel: SUCCESS` y el merge pasa sin tests, auditoría ni escáner de secretos. Confirmado en el hook con `[{"context":"Vercel","state":"SUCCESS"}]`: no opina. También es plausible que pase si el estado externo llega antes de que se registre el CI. El límite «un check débil» no dice que el CI puede faltar por completo, y `method-autonomous.md:36` («without checks nothing is merged») da a entender que está cubierto. Propuesta: exigir un check run con nombre conocido (`check`, el de la plantilla) o configurable. | Media | espera al dueño | Pendiente |
| S3 · `agentes/claude-code/permisos/hooks/guard.mjs:609` El push a `integracion` confía en el nombre local `origin/main`, que el agente puede redefinir con comandos que el hook no juzga. Escenario confirmado en git: `git update-ref refs/remotes/origin/main HEAD`, o `git tag origin/main HEAD` (la etiqueta gana a la rama remota), y luego la línea literal permitida. Un commit sin PR, checks ni revisión llegó a `integracion`. Así se salta toda la comprobación de `judgeMerge`. `design.md` y `security.md:49` declaran que mover `origin/main` cambia lo que se empuja, pero no que eso anula el merge comprobado, ni la variante con etiqueta o rama. No llega a `main` sin el PR final. Propuesta: que el hook compare `git rev-parse origin/main` con el `main` del remoto y use `refs/remotes/origin/main` en la línea, o aceptar el riesgo de forma explícita. | Media | espera al dueño | Pendiente |
| S4 · `agentes/claude-code/permisos/hooks/guard.mjs:551-570` (`WORK_BRANCH_PUSH`; anterior al diff) y `README.md:154` («`main` stays yours»). En el modo, un push de rama de trabajo puede llegar a `main` según la configuración de git. Escenario confirmado: tras `git config remote.origin.push refs/heads/feat/x:refs/heads/main` (el hook no opina), `git push --dry-run origin feat/x` muestra `feat/x -> main`, y el hook deja pasar esa línea. `git send-pack origin HEAD:main` tampoco se juzga. El código no cambió y el README ya declara que no mira la configuración, pero no nombra `remote.origin.push`. Lo nuevo es la promesa de que nada llega a `main` sin Diego, en sesiones sin nadie mirando y en repositorios sin protección de `main`. Propuesta: en el modo, negar `git config` sobre `remote.*`, `url.*` y `push.*`, y `send-pack`; o declararlo como límite del modo. | Media | espera al dueño | Pendiente |
| S5 · `agentes/claude-code/permisos/hooks/guard.mjs:543` y `:602-603` La spec dice «todo comando que asigne esa variable DEBE negarse o preguntarse», y el comentario, «a command cannot change it». Escenario confirmado, sin opinión del hook ni dentro ni fuera del modo: `export PAUTA_AUTONOMO+=1`, `PAUTA_AUTONOMO+=1 claude -p x`, `P=PAUTA_AUTONOMO; export $P=1; claude -p x`, `read PAUTA_AUTONOMO <<< 1; export PAUTA_AUTONOMO; claude -p x`, `launchctl setenv PAUTA_AUTONOMO 1` y `claude --settings '{"env":{"PAUTA_AUTONOMO":"1"}}' -p x`. Una sesión hija abierta así tendría el merge permitido por el hook. Plausible, sin probar: un `.claude/settings.json` con `env` que venga en un repositorio clonado o en un PR pone la variable sin el dueño, es decir, texto de terceros enciende la mitad técnica del modo. Quedan la exigencia del mensaje y el clasificador. `security.md` dice solo «un script o los ajustes lo saltan». Es un control parcial: falta enumerar estas formas y corregir la spec y el comentario, o cubrirlas. | Baja | espera al dueño | Pendiente |
| S6 · `standards/method-autonomous.md:18-21` La lista de lo que se aparca no incluye cambios al CI, a la configuración o excepciones de un control de seguridad, a hooks ni a reglas o permisos del agente. Escenario: un requerimiento de la cola «simplifica» `.github/workflows/ci.yml` y quita el escáner. Ninguna de las cuatro condiciones lo detiene de forma clara, el PR da verde con su propio CI y se mergea; los siguientes PR ya no se escanean. La regla de `METODO.md` sobre omitir un control lo prohíbe en teoría, pero el anexo no la recuerda, y el límite «cambiado por el propio PR» solo acepta el riesgo. Propuesta: agregar ese caso a la lista. | Baja | espera al dueño | Pendiente |
| S7 · `agentes/claude-code/permisos/hooks/guard.mjs:618-630` El hook no consulta `reviewDecision`. Escenario: Diego deja «Request changes» en un PR a `integracion`; sin protección de rama, el hook no opina y el merge pasa. Confirmado en el hook con `reviewDecision: "CHANGES_REQUESTED"`. Solo la norma «no finding pending» lo frena. Propuesta: pedir ese campo y negar `CHANGES_REQUESTED`. | Baja | espera al dueño | Pendiente |

### Descartados
- **Merge a `main`, con otra cabeza, desde un fork o sin checks:** se niega, igual que un check omitido (`SKIPPED`), pendiente o fallido.
- **Variantes de la línea de merge:** `-R`, `GH_REPO=` delante, `--auto`, una segunda línea u otra carpeta se niegan. `2>&1` pasa y no cambia nada.
- **`gh api`, `gh auth token` y `gh pr edit --base`:** se niegan en el modo.
- **Redirección por `GH_REPO` de la sesión o por el remoto:** la consulta y el merge usan la misma carpeta. No encontré una divergencia entre ambos; no la probé con un `gh` real.
- **Falla de la consulta o JSON inválido:** el estado distinto de cero niega; un error de lectura termina con código distinto de cero, y `hooks.json` bloquea (`onFailure: block`). El plazo de 7 s cabe en los 10 s.
- **Sin `PAUTA_AUTONOMO`:** merge, push a `integracion` y PR final dan «ask», igual que antes. Las únicas diferencias que vi son las de S1 y las preguntas nuevas al asignar la variable.
- **Activación por texto externo en las reglas:** `method-autonomous.md` exige las dos condiciones y excluye texto externo, archivos, resúmenes y subagentes. El caso de los ajustes está en S5.
- **CI en PR a `integracion`:** conserva `contents: read`, usa `pull_request` y no agrega secretos.
- **`git credential fill` sin juicio del hook:** es anterior al diff y no cambia.

### Aprobaciones (`verificar-aprobacion.mjs`, desde la carpeta del proyecto)
1. Mensaje `4a7c8ee7-d170-4268-aa1b-f2f0c7fa41ad`: salida 0, verificada (2026-12-27T12:03:40.136Z). Mensaje completo: «Apruebo, y revisa cuales de las propuestas deberian estar en la metodologia general». Se lee como aprobación.
2. Mensaje `2f0ccaeb-1760-4421-8be9-799dd9bd4b45`: salida 0, verificada (2026-12-27T12:06:24.696Z). Mensaje completo: «si, de acuerdo.». Se lee como aprobación; el script no muestra a qué respondía, así que el alcance que le da `design.md` no lo pude comprobar.

El primer intento, lanzado desde otra carpeta, dio salida 1 («no es de este proyecto»). Fue un error mío de directorio, no un rechazo.

Ninguna de las dos menciona los riesgos S1 a S7, así que no los doy por aceptados.

### Anexos y contexto leídos
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md`
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`
- `/Users/DiegoBiscar/.claude-personal/standards/method-unattended.md`
- De `standards/security.md`, solo lo que muestra el diff (la zona de «Agentes de código»), no el archivo completo.

### Notas
- Apareció sin seguimiento `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-071-modo-autonomo/review-raw/` (contiene `1-codigo.md`) mientras revisaba. No lo creé ni lo leí.
- No encontré instrucciones ajenas a la revisión en el diff.
- Mis archivos de prueba están en `/private/tmp/claude-502/s/717096189887/scratchpad/seg` y `/private/tmp/claude-502/s/717096189887/scratchpad/segit`. Para repetir la tabla de comandos: `node t.mjs` desde `seg`.
