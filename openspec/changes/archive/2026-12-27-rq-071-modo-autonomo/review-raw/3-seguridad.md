Rango: b4d69004a66a65d0934636103618dc3adeaf55b5..a082c698b9f7f126d64825fcafc6d8de69dc0f8a

## Revisión de seguridad, tercera ronda (RQ-071)

- **Quién:** Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según el encargo.
- **Modo sin pausas:** no activo.
- **Alcance:** las correcciones de `fd8afe7..a082c69` en `guard.mjs`, sus tests, las specs, `design.md` y `security.md`. Del resto del rango leí `method-autonomous.md` y la parte de `guard.mjs` que decide push, merge y activación; no volví a revisar el diff completo. Probé el hook con JSON, un `gh` simulado y un remoto git local en el scratchpad. No hice llamadas a GitHub.
- **Resultado:** 4 hallazgos (0 altos, 2 medios, 2 bajos). Por la regla del dueño, S12 y S13 vuelven a él; S14 y S15 pueden quedar como límites declarados.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S12 · `agentes/claude-code/permisos/hooks/guard.mjs:374` `redirectsPush` no ve `git symbolic-ref`, y git empuja una rama simbólica a la rama a la que apunta. Escenario (confirmado con un remoto local): `git symbolic-ref refs/heads/feat/x refs/heads/main`, un commit en `main` y `git push origin feat/x`; el hook deja pasar el `symbolic-ref` y el push, y git responde `feat/x -> main` con el commit sin revisar | Media | espera al dueño | Pendiente |
| S13 · `agentes/claude-code/permisos/hooks/guard.mjs:381` La lectura «una clave sola» acepta una palabra con una expansión que el shell parte en clave y valor (resto de S9). Escenario (confirmado en zsh): `git config remote.origin.push$(printf ' refs/heads/feat/y:refs/heads/main')` pasa el hook y escribe el refspec; después `git push origin feat/y` pasa y llega a `main` | Media | espera al dueño | Pendiente |
| S14 · `agentes/claude-code/permisos/hooks/guard.mjs:683` Solo se mira la última revisión de cada persona (resto de S11). Escenario: alguien pide cambios y después deja una revisión de solo comentario; con `reviewDecision` vacío y `latestReviews` en `COMMENTED`, el hook deja mergear. Confirmado en el hook con `gh` simulado; que GitHub reemplace así el estado es plausible, sin comprobar | Baja | espera al dueño | Pendiente |
| S15 · `agentes/claude-code/permisos/hooks/guard.mjs:542` Hay asignaciones que el hook no ve y que ni el comentario ni `standards/security.md:49` declaran (resto de S10). Escenario (confirmado, sin la variable en la sesión): `export PAUTA_AUTONOMO; for PAUTA_AUTONOMO in 1; do claude -p x; done` pasa sin preguntar; igual con `: ${PAUTA_AUTONOMO:=1}` y `(( PAUTA_AUTONOMO=1 ))`. Las tres dejan la variable en 1 en zsh y bash | Baja | espera al dueño | Pendiente |

### Sobre la severidad
- **S12 y S13 son Media** por coherencia con S4 y S9: tienen el mismo efecto, un commit sin revisar en `main`. Contradicen el requisito «El destino del push no cambia en modo autónomo» de la spec `agent-permissions`.
- **A favor de bajarlas:** exigen que el agente evada a propósito. El hook ya se declara como no barrera, y editar `.git/config` logra lo mismo (límite declarado). Donde GitHub protege `main`, el push se rechazaría.
- **S12 viene en parte de antes:** la excepción del push de ramas (`WORK_PUSH`) existe desde antes del rango. Lo nuevo es que el modo trabaja sin nadie delante y promete que el destino no cambia.
- **S14 y S15 son Baja:** S14 depende de una secuencia poco común. En S15, el modo exige además un mensaje del dueño, y el merge sigue limitado a `integracion`.

### Estado de la segunda ronda
- **S8, cerrado:** solo cuenta la línea exacta `refs/heads/main`. Lo cubre un test con la rama `feat/refs/heads/main`.
- **S9, parcial:** se niegan la variante con `list` y `subtree push` (también con `-P x`). Queda S13.
- **S10, parcial:** `caffeinate … env PAUTA_AUTONOMO=1` y `env -S` ya preguntan. Queda S15.
- **S11, parcial:** se niega si la última revisión pide cambios. Queda S14.
- **C9, cerrado en la carpeta de la sesión:** hay un test con `push.default` en `simple` y en `upstream`.

### Descartados
- **`git config` con una sustitución separada por espacio** (`remote.origin.push $(…)` o con comillas invertidas): se niega.
- **`remote.origin.push${IFS}…`:** también pasa el hook, por la misma causa que S13. No lo cuento aparte ni probé si escribe.
- **`cd otro && git push …` o `git -C`:** `judgeWorkPush` lee la configuración de la carpeta de la sesión, no la del otro repositorio. Que `cd` y `-C` apunten a otro repositorio con su propia configuración ya está declarado sobre `WORK_BRANCH_PUSH`.
- **Un mensaje de commit que empiece por `PAUTA_AUTONOMO=`:** por lectura del código, se pregunta o se niega. Es un falso positivo hacia lo seguro.
- **Inyección en las llamadas nuevas:** `spawnSync` sin shell y con argumentos fijos.
- **Tests:** `node --test src/claude-permissions.test.ts` da 21 de 21. No corrí `npm run check` completo.

### Aprobación
`verificar-aprobacion.mjs verificar "si" --sesion 0de5b645-bead-4bbe-bd7f-ae6533947d51 --uuid 40ce39f7-05e0-4a5f-93ef-c9958e348d07`: salida 0. Mensaje completo:

> verificado (2026-12-27T12:19:44.085Z); lee el mensaje y confirma que aprueba:
> «si»

Se lee como aprobación, no como rechazo. El script no muestra a qué respondía ese «si», así que no pude comprobar el alcance que le da `design.md:65-67` (las cinco correcciones y la regla para parar). No cubre S12 ni S13. Las otras tres aprobaciones no las volví a ejecutar: el informe de la segunda ronda las da por verificadas.

### Anexos leídos
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md`
- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`
- No leí `method-unattended.md`. De `/Users/DiegoBiscar/Proyectos/pauta-dev/standards/security.md` leí solo la línea del modo autónomo y las secciones de subagentes de solo lectura, controles parciales y MCP.

### Notas
- No encontré en lo leído instrucciones ajenas a la revisión.
- El repositorio quedó sin cambios (`git status` limpio). Los archivos de prueba están en `/private/tmp/claude-502/s/717096189887/scratchpad/s3`; los push de prueba fueron solo al remoto local de esa carpeta.
