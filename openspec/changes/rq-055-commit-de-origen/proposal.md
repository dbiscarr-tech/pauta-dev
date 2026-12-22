# Proposal

Tipo: metodología o contenido

## Why

RQ-055 (#86). La auditoría de IA del 2026-12-21 (`docs/auditoria-ia-2026-12-21.md`, hallazgo M4) encontró que las copias instaladas en `~/.claude*/CLAUDE.md` eran del 2026-12-20 mientras la fuente ya había cambiado el 12-21 (les faltaban la viñeta «One action per command» y el escaneo de secretos), y nada lo avisaba: la deriva se notaba por casualidad. `ia_dev doctor` ya detecta archivos «outdated», pero hay que acordarse de correrlo. Decisión de Diego (2026-12-21): abrirlo en el orden de costo creciente acordado; sin costo por turno.

## What Changes

- `ia_dev setup` anota en el manifiesto, por sección, el commit de origen (los 12 primeros caracteres de `HEAD`) y la ruta del clon, cuando el paquete corre desde un clon de git. Desde el paquete de npm (sin `.git`) no anota nada.
- `ia_dev doctor` muestra el commit instalado y avisa si el clon está más adelante (cuántos commits), o si el clon cambió de rama.
- El plugin de permisos de Claude Code agrega un hook `SessionStart` (`drift.mjs`) que, al iniciar una sesión, compara el commit anotado con el `HEAD` del clon y, si hay deriva, muestra al dueño una línea: «Las reglas instaladas son del commit X y el clon está N commits adelante: corre `ia_dev setup`». Sin deriva, o sin dato, no dice nada y no agrega nada al contexto del modelo.
- Tests del manifiesto, de `doctor` y del hook de deriva.

Fuera de alcance: escribir el commit dentro de `CLAUDE.md` (ver `design.md`), otros agentes además de Claude Code, `settings.json` (el hook viaja en el plugin, igual que `guard.mjs`) y hacer `git fetch` (el aviso mira solo el clon local).

## Capabilities

### New Capabilities

### Modified Capabilities
- `agent-setup`: el manifiesto registra el commit de origen y la ruta del clon.
- `installation-doctor`: `doctor` informa el commit instalado y la deriva; el hook de inicio de sesión la avisa.

## Impact

- `src/domain/plan.ts` (`ManifestSection`), `src/setup.ts`, `src/infrastructure/package.ts` (leer el commit), `src/doctor.ts`, `src/domain/doctor.ts`, `src/doctor-text.ts` y sus tests.
- `agentes/claude-code/permisos/hooks/hooks.json` y el nuevo `drift.mjs`; el manifiesto sigue siendo compatible hacia atrás (los campos nuevos son opcionales).
- `standards/security.md` no cambia; el aviso lee solo `git` y el manifiesto, sin red ni credenciales. Toca un hook de agentes (se ejecuta al iniciar cada sesión): lleva revisión de seguridad.
- Necesidades: entrega (versionado del instalador), observabilidad mínima de la deriva. Costo de velocidad: una línea al iniciar sesión solo cuando hay deriva; un `git rev-parse` y un `git rev-list` locales (milisegundos).
