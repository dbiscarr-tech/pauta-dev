# Proposal

## Why

RQ-008 (#69). El CI de los proyectos imprime `npm warn deprecated` en cada instalación: en `app-kit` y `app-a` aparecen `glob@7.2.3`, `inflight@1.0.6`, `@esbuild-kit/*` y hasta `eslint@9.39.5`, una dependencia directa. Nada los detecta, así que no se corrigen, y el gate (`npm run check`, `npm audit`) tampoco ve las APIs deprecadas que se escriben en el código. Quien lo sufre es Diego, que ve el aviso en el log cuando ya está mergeado; la tarea es que el aviso falle o se reporte donde se actúa: el CI, antes del merge.

## What Changes

- Estándar «Avisos de deprecación» en `standards/delivery.md`: qué se detecta, qué falla y qué solo se reporta.
- Un script plantilla, `check-deprecations.mjs`, con dos usos: en CI lee el log de `npm ci` y en local consulta el registro por las dependencias directas. Una dependencia **directa** deprecada deja el CI en rojo (en local se lanza a demanda: el script no forma parte de `npm run check`, que sigue rápido y sin red); las **transitivas** y otros avisos se reportan (con quién las trae) en el resumen del job, sin fallar. Una excepción documentada vive en `.deprecations-allow` y en `docs/decisiones.md`.
- `@typescript-eslint/no-deprecated` como error en el lint, y los tests corren con `--throw-deprecation` para las deprecaciones de Node.
- Se aplica primero a `ia_dev` (su `eslint.config.mjs`, su script `test`, su `ci.yml`); la plantilla `ci.yml` de `nuevo-proyecto` incluye el paso.
- `/revisar-cambio`: una dependencia nueva o actualizada no puede estar deprecada.
- Se documenta en `docs/metodologia.md` y `GUIA.md`, y se actualiza `global/CLAUDE.md` («Gate de calidad»).
- Fuera de alcance: migrar los demás proyectos (cada uno lo adopta con su propio RQ), arreglar deprecaciones transitivas que no controlamos, y los avisos propios de cada herramienta de build (se reportan, no se interpretan).

## Capabilities

### New Capabilities

- `deprecation-checks`: qué avisos de deprecación detecta el gate, cuáles fallan y cuáles se reportan.

### Modified Capabilities

## Impact

- `standards/delivery.md`, `global/CLAUDE.md` («Gate de calidad»), `skills/revisar-cambio/SKILL.md`, `skills/nuevo-proyecto/plantillas/` (`ci.yml` y el script nuevo), `skills/nuevo-proyecto/SKILL.md`, `eslint.config.mjs`, `package.json` (script `test`), `.github/workflows/ci.yml`, `docs/metodologia.md`, `GUIA.md`, `docs/REQUIREMENTS.md` y `src/content.test.ts`.
- Necesidades del «Proceso en cada funcionalidad»: entrega (dependencias y gate) y seguridad (dependencias). No toca API, datos, identidad, observabilidad, integraciones ni interfaz.
- No cambia lo que `ia_dev setup` instala en los agentes, salvo la plantilla nueva dentro de la skill `nuevo-proyecto`.
