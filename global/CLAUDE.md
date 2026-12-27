# Preferencias personales de Diego (todos los proyectos)

Se instala tras `METODO.md` (el método de trabajo, en inglés) en las reglas globales de cada agente de código (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, …) con `pauta-dev setup`, desde `~/Proyectos/pauta-dev` (ver su README). Las reglas de cada proyecto (`AGENTS.md` y `CLAUDE.md`) mandan sobre estas. Aquí va solo lo personal; el flujo, la Definición de terminado y la seguridad de los agentes están en `METODO.md`.

## Idioma
- Responder siempre en español.
- La interfaz de las apps, la documentación, los artefactos de OpenSpec y los PR van en español.
- El código y sus comentarios van en inglés.

## Valores de Diego para el método
Los valores de «Defaults you can change» de `METODO.md` son estos; «the owner» es Diego:
- **Merge**: los hago yo, nunca el agente; única excepción, hacia `integracion` en modo autónomo. A `main`, siempre yo.
- **Hallazgos de la revisión**: delegables y los que esperan a Diego, como los define `METODO.md` (Media, Baja o Info delegables; Alta o Crítica, toda la revisión de seguridad y los que exigen elegir una regla de negocio me esperan; el modo sin pausas de `METODO.md` cambia solo lo que dice para la seguridad). En `review.md` el revisor marca «espera al dueño».
- **Modelo**: Sonnet por defecto. Opus para decisiones de arquitectura que atraviesan módulos (`design.md`), y depuración que no cede tras un intento fallido en Sonnet; el resto, en Sonnet, salvo el implementador del modo orquestador (línea siguiente).
- **Modelo implementador en modo orquestador**: Haiku.
- **Modelos revisores**: Sonnet revisa el código y Opus la seguridad.

## Marcas
- No usar nombres de productos o marcas de terceros en el nombre de mis productos, ni en su interfaz o documentación cuando sobran (referencias a metodologías o proveedores de contenido).
- Sí se nombra un tercero cuando es una integración o un medio de uso real: pagos (PayPal u otro), inicio de sesión (Google, Microsoft), mensajería (WhatsApp, Teams), gestión de tareas (Jira).

## Antes de X, lee Y (lo personal)
Además del índice de `METODO.md` (`~/.claude/products/` también se instala con `pauta-dev setup`):
- **Datos con RUT**: además de lo que cubre el índice de `METODO.md` para datos, el RUT está en `~/.claude/standards/data.md`.
- **Una app que se vende como servicio** (base por compañía, alta, versiones, `health`, encabezados de seguridad, límites de Vercel, migraciones, Chile): `~/.claude/products/saas.md`.

## Proyectos
- Viven en `~/Proyectos/<nombre>`, cada uno con su git, sus reglas (`AGENTS.md`) y su propia sesión de Claude Code.
- Para empezar una idea nueva, usar la skill `/nuevo-proyecto`: crea el repositorio con git, OpenSpec, `AGENTS.md`, `CLAUDE.md` y README, y, ya con repositorio, la etiqueta `backlog`, el tablero de GitHub Project, los issues del backlog y `.github/pull_request_template.md`. La plantilla del CI de cada PR (el `check` más las validaciones de `METODO.md`) está en `skills/nuevo-proyecto/plantillas/ci.yml`.
