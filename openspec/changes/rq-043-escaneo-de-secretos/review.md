# Revisiones de RQ-043

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `Sonnet 5.5`), 2026-12-20, sobre `main...e873b9b`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `Sonnet 5.5`), según los `Co-Authored-By`.
- **Alcance:** los dos workflows, el test de anclas, `standards/security.md`, `global/METODO.md` y `docs/metodologia.md`, contra la spec y el `design.md`. No ejecutó el escáner; corrió el test de anclas.
- **Resultado:** 2 hallazgos (2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `.github/workflows/ci.yml`, paso del escaneo (línea de `tar`; igual en la plantilla). `tar` extrae solo un miembro llamado `betterleaks`. Escenario: una versión futura trae el binario como `./betterleaks` o en una carpeta → el paso falla con «not found in archive» aunque la suma sea correcta (falla ruidosa, no un falso verde) | Info | delegable | Corregido (delegado): la entrada de `standards/security.md` dice que al subir la versión se comprueba que el `.tar.gz` sigue trayendo `betterleaks` en su raíz |
| C2 · `.github/workflows/ci.yml`. El escaneo recorre todas las ramas descargadas. Escenario: un token falso de un fixture en el historial deja el primer CI en rojo | Info | delegable | Se deja como está: el historial de este repositorio se escaneó con el comando del workflow («no leaks found», tarea 1.1); la exención de un falso positivo ya está prevista |

- **Descartados:** falta de `pipefail` (no hay pipes donde importe); firma de `checksums.txt` sin verificar (la suma fija en el repositorio cubre la integridad); que Dependabot no actualice el binario (límite declarado); `fetch-depth: 0` buscado en todo el archivo y no dentro del paso (débil, suficiente).
- **Comprobado sin hallazgo:** shell de `run` (`bash -e`), el paso corre si falla `check`, los dos workflows idénticos, el paso de deprecaciones sigue último, cada escenario de la spec tiene cobertura en el workflow o en la documentación.

## 2. Revisión de seguridad

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `Opus 5.5`), 2026-12-20, sobre `main...e873b9b`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `Sonnet 5.5`), según los `Co-Authored-By`.
- **Alcance:** los dos workflows, `standards/security.md`, `global/METODO.md`, `docs/metodologia.md` y el test de anclas; el binario v2.0.3 contrastado sin red y el comando del workflow corrido en un repositorio desechable.
- **Resultado:** 4 hallazgos (1 medio, 2 bajos, 1 informativo). Todos esperan al dueño.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `standards/security.md` («Límites») y `skills/revisar-cambio/SKILL.md` (tabla de riesgo). Un diff que solo agrega una huella a `.betterleaksignore` no activa la lente de seguridad (la tabla pide «reglas que exceptúen un control», y una huella es un dato). La huella es `sha256(valor)` sin clave: el revisor de código no sabe a qué hallazgo corresponde ni si hay aprobación anotada. Escenario: un agente sube un token real, el CI queda en rojo, agrega su huella en el mismo PR → solo se lanza la lente de código, el CI pasa a verde con el secreto expuesto y sin aprobación. Propuesta del revisor: que la tabla de riesgo incluya un cambio en un archivo de excepciones | Media | espera al dueño | Corregido (2026-12-20, el dueño dijo «corrige» a la propuesta del revisor): la tabla de riesgo y el paso 3 de `/revisar-cambio` y la condición del punto 3 de `METODO.md` incluyen «los datos de una excepción (como `.betterleaksignore`)»; la entrada del catálogo exige la anotación con la huella, el archivo y la regla. Escenario nuevo en la spec y anclas en el test |
| S2 · `src/content.test.ts:282-306`. Las formas que el control dice cubrir solo tienen anclas de texto y la prueba manual de 2.4. `includes("--redact")` acepta `--redact=10` (mostraría el 90 % del secreto); `!includes("--validate")` no detecta `-v`, `-a`/`--analyze` ni `BETTERLEAKS_VALIDATE` en el `env:` | Baja | espera al dueño | Corregido (2026-12-20): el test fija el comando exacto, rechaza `--redact=`, `-v`, `--analyze` y variables `BETTERLEAKS_*` de validación o configuración, y exige que el `env:` del paso tenga solo la versión y la suma; visto fallar con `--redact=10`, `-v`, `--analyze` y una variable de validación |
| S3 · ambos workflows, paso del escaneo. `--redact` censura solo el valor que coincide con una regla; el log imprime la línea de contexto y `git.message`. Escenario: `password: Hunter2Secret99 and ghp_…` en un mensaje → el log muestra `password: Hunter2Secret99 and REDACTED`. La entrada «Límites» no lo dice | Baja | espera al dueño | Corregido (2026-12-20): se declara en los «Límites» de la entrada y en el `design.md` que el log muestra la línea completa y el mensaje del commit, y que otro secreto de formato desconocido en la misma línea sale en claro |
| S4 · ambos workflows, comentario «the finding shows it». La salida de terminal no muestra la huella: solo el reporte `-o`. Quien exceptúa tiene que correr el escáner en local; sin `--redact` el valor entra en la terminal o en el contexto del agente. El estándar no dice cómo obtenerla | Info | espera al dueño | Corregido (2026-12-20): la entrada dice cómo obtener la huella (reporte `-o -` con `--redact`, campo `match.fingerprint`) y que nunca se corre sin `--redact` en una terminal ni en el contexto de un agente; se quitó «the finding shows it» de los dos workflows |

- **Descartados:** configuración o ignore autodescubiertos desde un PR (la v2.0.3 no los carga solos); variables `BETTERLEAKS_*` (solo el workflow o un paso anterior las fija, y un PR ya puede editar el workflow); integridad de la descarga (URL y suma fijas, `sha256sum -c` corta antes de `tar`); fuga por `set -x`; la huella en `.betterleaksignore`; el token de `checkout`; los controles previos del CI no cambian de orden ni de condiciones; coherencia con «Excepciones a un control de seguridad» (el defecto es el enrutamiento, S1).

## 3. Revisión de seguridad (segunda pasada, sobre las correcciones de S1–S4)

- **Quién:** subagente `pauta-revisor` (modelo que respondió: `Opus 5.5`), 2026-12-20, sobre `316af29..6be4a7d`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `Sonnet 5.5`), según los `Co-Authored-By`.
- **Alcance:** solo las correcciones: los dos workflows, `METODO.md` punto 3, `SKILL.md` (descripción, tabla, paso 3), el test, `standards/security.md` y los artefactos del change. El revisor corrió en local las aserciones nuevas contra variantes del paso.
- **Resultado:** 4 hallazgos (3 bajos, 1 informativo). Todos esperan al dueño.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S5 · `src/content.test.ts:297-305` y la promesa de `standards/security.md:31`. El test no «fija el comando exacto»: fija la línea `args=(...)` como subcadena y prohíbe patrones. Escenario: pasan todas las aserciones `args+=(--exit-code 0)`, `… "${args[@]}" \|\| true`, `continue-on-error: true`, `args+=(--config .betterleaks.toml)`, `args+=(--ignore-file docs/x.txt)` y `BETTERLEAKS_CONFIG` a nivel del job → el hallazgo ya no deja el job en rojo o una excepción entra sin pasar por `.betterleaksignore`. Propuesta: comparar el paso completo con el texto esperado; lo del `env` fuera del paso, con un test sobre el archivo entero o declarado como límite | Baja | espera al dueño | Pendiente |
| S6 · `skills/revisar-cambio/SKILL.md:75`. La lente se activa con un diff que solo agrega una huella, pero el bullet del paso 3 sigue siendo genérico («cada excepción del diff tiene esa aprobación anotada»): no pide la huella, el archivo y la regla, que solo están en `standards/security.md:30`. Escenario: la nota dice «el dueño aprobó exceptuar un falso positivo» y se agregan dos huellas, la aprobada y la de un token real → el revisor ve una aprobación y no reporta. Propuesta: que el bullet pida una anotación por huella, con huella, archivo y regla, o que remita a «Secretos en el repositorio» | Baja | espera al dueño | Pendiente |
| S7 · `SKILL.md:29` y `:67`, `METODO.md:64`. El enrutamiento cubre los datos de una excepción, no un diff que solo cambia el paso del CI que implementa el control. Escenario: un diff que solo agrega `args+=(--config .betterleaks.toml)` o `--exit-code 0` en los `ci.yml` y un `.betterleaks.toml` → solo la lente de código. Propuesta: agregar a la fila «el paso o la configuración de un control de seguridad del CI (escaneo de secretos, auditoría)», o decir «un archivo de excepciones o de configuración de un control» | Baja | espera al dueño | Pendiente |
| S8 · `SKILL.md:3`, `:29`, `:67`. La redacción mete «o los datos de una excepción» en medio de la lista de verbos y se puede leer como «reglas que exceptúen … los datos de una excepción», otra vez una regla y no un dato. `METODO.md:64` lo pone como ítem aparte al final, sin ambigüedad. Propuesta: mover el ítem al final en los tres lugares | Info | espera al dueño | Pendiente |

- **Descartados:** coherencia general del disparador (descripción, tabla, paso 3 y `METODO.md` nombran lo mismo); otros nombres de archivo de excepciones (quedan cubiertos por «los datos de una excepción»); anclas previas intactas; S3 y S4 no prometen de más; configuración o ignore autodescubiertos (la v2.0.3 no los carga solos; sin red no se reabrió); la variante `-V` (sin evidencia de que valide); que la anotación de la aprobación la escriba el agente y nadie la contraste (límite previo, declarado en «Excepciones a un control de seguridad»).
