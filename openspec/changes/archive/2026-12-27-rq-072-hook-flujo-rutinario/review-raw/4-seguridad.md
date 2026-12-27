Rango: 237bdda6a5f749bfc6896416c3d9d7341d6da593..fa2efdebf02390abddcb183b081081d1666feecd

## Revisión de seguridad (segunda vuelta)

- **Quién:** Claude Code, lente de seguridad (modelo que respondió: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** no activo.
- **Implementó:** Claude Code (modelo `claude-sonnet-5-6`), según los `Co-Authored-By` de los 11 commits del rango.
- **Alcance:** foco en `9bdd52a..fa2efde` y en si S1 a S4 quedan completas.
  - Leí `guard.mjs` entero, `hooks.json`, los tests nuevos, `README.md`, `standards/method-session.md`, `standards/security.md`, la fila RQ-072 y el change.
  - Probé el hook con JSON por stdin en la carpeta del proyecto, sin ejecutar los comandos probados. No corrí `npm run check`.
- **Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md`, de la carpeta instalada.
- **Resultado:** 1 hallazgo (bajo). S1, S2 y S4 quedan completas. S3 queda completa para las etiquetas, pero no para `--base`.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S5 · `/Users/DiegoBiscar/Proyectos/pauta-dev/agentes/claude-code/permisos/hooks/guard.mjs:589`: resto de S3. S3 nombraba también `--base`, pero la decisión y la corrección tratan solo las etiquetas y el reemplazo de texto. `gh pr edit <n> --base <rama>` sigue pasando sobre cualquier PR del repositorio y con cualquier rama. Ese efecto no está en los riesgos aceptados de `README.md`, `standards/security.md` ni «Risks» del design (el design solo lista la opción), y la tabla que se mostró a Diego antes de su «si» no lo mencionaba. Escenario: `gh pr edit 1 --base main` da «sin pregunta» (**verificado**), así que un agente engañado puede cambiar el destino de un PR ajeno o ya revisado. **Plausible**: el dueño lo mergea en otra rama, o se activa un workflow que depende de la rama base. El merge sigue preguntando. | Baja | espera al dueño | Pendiente |

**Propuesta para S5 (sin aplicar):** quitar `base` de `pr edit` (queda en `pr create`, que es el flujo rutinario) y agregar el caso a `STILL_ASKS`, o declarar el efecto en `README.md`, `security.md` y el design.

## Estado de S1 a S4

- **S1, completa.** No queda retroceso exponencial en `ROUTINE_GH` ni en `WORK_PUSH`: cada repetición exige un separador y sus alternativas no se solapan.
  - Con 60 y con 2.000 repeticiones de 16 formas (las seis de `gh`, `git push`, `git add`, `cd` y espacios), seguidas de `; git push --force origin main`, siempre dio `deny` en 26 a 38 ms.
  - Queda costo cuadrático en código **anterior al change**: `shortHas`, la expresión de `-f` en `judgeGitCommand` y `closingParen`. Con 30.000 caracteres tarda 0,4 a 0,5 s.
  - Con 160.000 caracteres, `git push -fff…` tarda 9,4 s y `((((…` pasa de 12 s, por encima del plazo de 10 s. La versión base da lo mismo, así que el diff no lo empeora y no es un hallazgo. Al vencer el plazo, `onFailure: "block"` bloquea desde Claude Code 2.1.295, según la documentación que citó la primera vuelta; no lo volví a comprobar.
- **S2, completa según lo decidido.** El alcance real de las tarjetas (cualquier tablero al que llegue el token) está en `README.md`, `security.md`, design y proposal.
- **S3, completa para etiquetas.** `--label`, `--add-label` y `--remove-label` preguntan en `pr create`, `pr edit` e `issue edit`. También preguntan con `=`, `-l`, comillas, salto de línea, encadenadas, `gh api` y `gh label create`.
  - La única forma de poner una etiqueta sin pregunta es `gh issue create --label <cualquiera>`. Está declarada en los documentos y a Diego se le dijo que las de issues quedaban.
  - `gh issue view 1 --add-label x` tampoco pregunta, pero `view` no tiene esa opción (por conocimiento de `gh`, no ejecutado). Es anterior al change.
  - El reemplazo de texto está declarado. Falta `--base` (S5).
- **S4, completa.** Las tres aprobaciones tienen cita, fecha, sesión e id de mensaje.

## Aprobaciones

Ejecuté `verificar-aprobacion.mjs verificar` sin `--home`. Las tres salieron con código 0.

1. `6e40d5dd-82b4-4765-a4a9-c16376b997a1`: «verificado (2026-12-27T11:32:07.818Z); lee el mensaje y confirma que aprueba: «antes de eso, revisa desde mi anterior mensaje tuve que dar +5 aprobaciones al hook para que trabajara, lo que bloquea demasiado el trabajo.»»
   - Es el pedido que origina el change, no una aprobación. `design.md` lo describe así («el pedido de quitar confirmaciones»). Por sí solo no autoriza nada.
2. `c4923475-b5dc-4dbc-9116-2167e32edcb3`: «verificado (2026-12-27T11:35:35.149Z); lee el mensaje y confirma que aprueba: «ye»»
   - Aprueba. Responde a «¿Apruebas la propuesta de RQ-072 para que modifique el hook según ese diseño?», que incluía el riesgo aceptado.
3. `6570e424-02f1-40ad-88f9-1358f47c6731`: «verificado (2026-12-27T11:43:36.393Z); lee el mensaje y confirma que aprueba: «si»»
   - Aprueba. Responde a «¿Apruebas las cinco recomendaciones (S1, S2, S3, C3 y S4) para que las aplique?».
   - La recomendación de S3 era quitar las etiquetas de `pr create` y `pr edit`. Quitarlas también de `issue edit` es más estricto y no abre nada. No mencionaba `--base`.

Como «ye» y «si» no dicen qué aprueban, leí en la transcripción de esa sesión solo el mensaje del agente anterior a cada uno.

## Descartados

- **Otras formas de salir de la lista:** URL como issue, `--repo`, redirección, `$(…)`, `--milestone`, una segunda línea y `gh pr merge` siguen preguntando.
- **Opción como valor en `item-edit` (`--id --id`):** la expresión lo acepta, pero `gh` toma la palabra siguiente como valor. No abre otra acción.
- **`--body-file` con cualquier archivo, `GH_REPO`, forks y `@menciones`:** riesgos ya declarados y aprobados con la propuesta.
- **Regla de conducta ampliada (`standards/method-session.md:19`):** se limita al issue, la tarjeta y el PR del requerimiento. El merge, producción y las esperas del método no cambian.
- **Dependencias, credenciales y workflows:** el diff no los toca. En `.github/workflows/` nada reacciona a etiquetas ni a issues.
- **Texto ajeno a la revisión:** ningún archivo leído pedía algo fuera de la tarea.

Dejé los scripts de prueba `/private/tmp/claude-502/s/343816755464/scratchpad/probe.mjs` y `/private/tmp/claude-502/s/343816755464/scratchpad/probe2.mjs`, y una copia del hook de la base en `/private/tmp/claude-502/s/343816755464/scratchpad/base-guard.mjs`. No modifiqué el repositorio. Al terminar apareció sin seguimiento `openspec/changes/rq-072-hook-flujo-rutinario/review-raw/3-codigo.md`, que no es mío.
