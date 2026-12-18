# Design

## Context

Ver proposal.md. Hoy el gate (`npm run check` y el CI de `skills/nuevo-proyecto/plantillas/ci.yml`) corre lint, typecheck, tests, build, OpenSpec y `npm audit`. Ninguno mira los avisos de deprecación: `npm ci` los imprime en el log y el job termina en verde. En `ia_dev` no hay ninguno hoy (verificado: `npm ci` sin avisos, cero usos deprecados con `@typescript-eslint/no-deprecated`, tests en verde con `--throw-deprecation`). En los otros proyectos sí los hay, vistos en el log del último CI de `app-kit` y `app-a`.

## Goals / Non-Goals

**Goals:**
- Que un aviso de deprecación accionable falle antes del merge, y el resto sea visible.
- Un solo script reutilizable, sin dependencias nuevas.

**Non-Goals:**
- Migrar los demás proyectos ni arreglar lo que no controlamos (transitivas).
- Interpretar los avisos propios de cada herramienta de build.

## Decisions

- **Directas fallan, transitivas se reportan.** Una dependencia directa se puede cambiar o actualizar; una transitiva depende de otro paquete, y fallar por ella bloquearía todos los PR sin salida (hoy `glob@7.2.3` viene de `exceljs`). Alternativa descartada: fallar por todo: sin acción posible, el gate pasaría a ignorarse.
- **Dos fuentes, un script.** En CI: `npm ci 2>&1 | tee npm-ci.log` y `node check-deprecations.mjs --log npm-ci.log` (ve todos los avisos reales). En local: sin `--log`, consulta `npm view <paquete>@<versión> deprecated` solo por las dependencias directas (decenas de llamadas, no cientos), porque `npm install --dry-run` no imprime avisos de deprecación (comprobado en `app-a`).
- **Script en JavaScript plano (`.mjs`), sin dependencias.** Se copia como plantilla en `skills/nuevo-proyecto/plantillas/check-deprecations.mjs` y `ia_dev` lo usa desde ahí en su CI. Las funciones de análisis (parsear el log, clasificar directa o transitiva, leer `.deprecations-allow`) son puras y se prueban con `node:test`; la entrada y salida (leer archivos, llamar a `npm`) va aparte.
- **Excepciones.** `.deprecations-allow`, una línea por `paquete@versión  # motivo; hasta AAAA-MM-DD`, más la entrada en `docs/decisiones.md` que exige la «Decisión de un proyecto» de `delivery.md`. Una excepción vencida falla, para que no sea permanente.
- **Código.** `@typescript-eslint/no-deprecated` como error (ya viene en typescript-eslint 8; hace falta el lint con tipos que `ia_dev` ya usa). Node: el script `test` pasa a `node --throw-deprecation --test …`. Las apps con Next u otra herramienta de build suman el log del build al `--log`, y sus avisos se reportan, no fallan.
- **`/revisar-cambio`:** una dependencia agregada o actualizada en el diff no puede estar deprecada (se comprueba con el script o `npm view`); es un hallazgo de severidad Baja si lo está y hay alternativa.

## Estándares

- **Entrega:** se agrega la entrada «Avisos de deprecación» a `standards/delivery.md` con el formato de `standards/README.md` («Dependencias» ya pide dependencias mantenidas). Desviaciones: ninguna.
- **Seguridad:** `npm audit` cubre vulnerabilidades, no deprecaciones; no se modifica. Referencia: `standards/security.md`, «Dependencias».

## Risks / Trade-offs

- La consulta al registro en local necesita red y es lenta con muchas dependencias directas. Mitigación: solo las directas; si no hay red, avisa y no falla (el CI sí valida).
- Un aviso transitivo que se vuelve crítico queda solo reportado. Mitigación: lo cubre `npm audit` si hay vulnerabilidad; si es solo deprecación, se ve en el resumen.
- Un cambio de formato del mensaje de npm rompería el parseo. Mitigación: el test usa líneas reales de los logs de `app-kit` y `app-a`, y el script avisa si el log trae `deprecated` pero no se pudo interpretar ninguna línea.
