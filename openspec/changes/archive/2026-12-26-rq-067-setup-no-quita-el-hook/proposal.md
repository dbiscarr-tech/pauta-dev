# Proposal

## Why

RQ-067 (#117). El 2026-12-23 un `ia_dev setup` dejó una carpeta de configuración unas 8 horas sin el hook de permisos. Las sesiones abiertas quedaron con Bash bloqueado y una nueva corrió sin el hook.

La causa: en esa carpeta se instaló el perfil `base` sobre `personal`. Se reprodujo en un `HOME` de prueba (con pauta-dev 0.8.1): `base` quita el hook, `auditar-normas`, `nuevo-proyecto`, `document-feature` y `products/`, y después `doctor` dice «Everything is up to date». El plan lo lista como líneas «remove» entre unas 20, con una sola confirmación, y la pregunta del perfil propone siempre `personal`, sin mirar qué está instalado. Cómo se eligió `base` ese día (pregunta interactiva o `--perfil`) no se comprobó.

## What Changes

- El perfil propuesto (Enter, y `--yes` sin `--perfil`) es el que ya está instalado en las carpetas elegidas; un agente sin instalación cuenta como `personal` (decisión de Diego, 2026-12-26, S1). Si salen perfiles distintos, hay que elegirlo.
- **BREAKING**: `ia_dev setup --yes` sin `--perfil` ya no cambia una instalación `base` a `personal`, y falla si las carpetas tienen perfiles distintos.
- Si el plan quita todo el hook de permisos de un agente, lo avisa al final del plan y pide una segunda confirmación. Con `--yes` basta haber nombrado `--perfil`.
- `ia_dev doctor` dice cuándo una carpeta de un agente con permisos instalables no los tiene por su perfil. No cambia el código de salida.

## Capabilities

### New Capabilities

### Modified Capabilities

- `setup-profiles`: perfil propuesto según lo instalado.
- `agent-permissions`: quitar el hook se avisa y se confirma aparte.
- `installation-doctor`: aviso de instalación sin permisos.

## Impact

- Código: `src/cli.ts`, `src/setup.ts`, `src/plan-text.ts`, `src/doctor-text.ts` y `src/domain/`. Documentación: `README.md`.
- Necesidades: seguridad (permisos de agentes; pide revisión de seguridad). Sin datos, API, interfaz gráfica ni dependencias nuevas.
- Fuera de alcance: que las sesiones abiertas dejen de bloquearse cuando falta el hook (bloquear ante un fallo es lo correcto), y que un agente edite o borre la carpeta del hook por fuera de `setup`.
