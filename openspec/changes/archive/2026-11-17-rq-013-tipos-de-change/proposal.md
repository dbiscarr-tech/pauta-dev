## Why

RQ-013 (#86). El método supone una app web: la «Definición de terminado» pide probar la app corriendo, vista móvil y base aislada. proyecto-infra (configuración de un producto e infraestructura) la reescribió en su `CLAUDE.md` porque sus pruebas son contra un DEV compartido y con estado: unas las hace Diego (privilegios o criterio) y otras no valen en DEV y quedan dispersas en los `tasks.md` archivados. Lo mismo pasa, en menor grado, con `ia_dev` (contenido, sin app) y con las bibliotecas compartidas.

Decisión de Diego (2026-11-17): una sola metodología con tipos de change, no una separada; sin tipo declarado el proyecto es app web y nada cambia para él.

## What Changes

- `global/METODO.md` gana la sección «Change types»: seis tipos (app web, infraestructura y configuración, biblioteca compartida, metodología o contenido, análisis o decisión, trámite), cada uno con su gate, su «probado en…» y su nivel de OpenSpec. La «Definición de terminado» remite a esa sección en los puntos 2, 4 y 5.
- Cada verificación indica quién y dónde (`agent`/`owner` en `DEV`, `pending PROD`/`pending pilot`) solo cuando no es la del agente en local.
- Lista acumulada `docs/verificacion.md` de lo que no vale en DEV, y ronda de verificación en infraestructura y configuración: el agente junta los pedidos de prueba a Diego y propone una regresión completa por grupo de changes.
- Estado ⏸ (bloqueado por Diego o un tercero) en `docs/REQUIREMENTS.md`, en la plantilla de `/nuevo-proyecto` y en su convención.
- El proyecto declara su tipo en su `CLAUDE.md`; un change puede declarar otro en su `proposal.md`. Las plantillas de `/nuevo-proyecto` (`CLAUDE.md`, `config.yaml`, `pull_request_template.md`) y `/revisar-cambio` lo reconocen.
- Fuera de alcance: aceptación por versión en las apps y el arreglo de `medir` (van aparte).

## Capabilities

### New Capabilities
- `change-types`: tipos de change con su gate, su «probado en…» y su nivel de OpenSpec; quién y dónde verifica; lista acumulada y ronda de verificación; estado ⏸.

### Modified Capabilities

## Impact

- Contenido: `global/METODO.md`, `global/CLAUDE.md` (solo si hace falta un valor de Diego), `skills/nuevo-proyecto/` (plantillas y `SKILL.md`), `skills/revisar-cambio/SKILL.md`, `docs/REQUIREMENTS.md` y `README.md`.
- Tests: anclas en `src/content.test.ts`.
- Necesidades que toca: entrega (gate y definición de terminado por tipo). No toca API, datos, identidad, seguridad, observabilidad, integraciones ni interfaz.
- Compatibilidad: sin tipo declarado, todo sigue igual que hoy.
