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
