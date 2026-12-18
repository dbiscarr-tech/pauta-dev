## 1. Regla

- [x] 1.1 Regla en `global/METODO.md` y `global/CLAUDE.md`: al empezar a trabajar, verificar en los ajustes de Claude Code que el autocompact del modelo en uso esté activo y en `auto`, y si no, avisar a Diego y sugerir `/autocompact auto`; con test de ancla en `src/content.test.ts`. Evidencia: regla en la viñeta «Model» de `global/METODO.md` (solo ahí: `global/CLAUDE.md` guarda las preferencias personales, no reglas del método); `npm test` con 232 de 232, incluido el test nuevo «asks to check the autocompact setting». Implementó: Sonnet 5.5 (sesión).
- [x] 1.2 Misma línea en `guidance` de `apply` de `openspec/config.yaml` y de `skills/nuevo-proyecto/plantillas/config.yaml`. Evidencia: línea nueva en `guidance` de `apply` de ambos archivos; `openspec validate --all --strict` y `npm test` en verde. Implementó: Sonnet 5.5 (sesión).
- [x] 1.3 Alinear `GUIA.md`, `README.md` y `docs/metodologia.md`. Evidencia: línea nueva en el paso 4 de `GUIA.md` y en el párrafo del modelo de `docs/metodologia.md`; `README.md` no describe el flujo ni el modelo, no cambia. Implementó: Sonnet 5.5 (sesión).

## 2. Cierre (Definición de terminado)

- [x] 2.1 Tests de la lógica central y del comportamiento clave: el test de ancla de la tarea 1.1. Evidencia: `npm test` 232 de 232 con el test «asks to check the autocompact setting when starting a session».
- [x] 2.2 `npm run check` en verde. Evidencia: `npm run check` (lint, typecheck, tests y build) con salida 0.
- [x] 2.3 Revisión con `/revisar-cambio` por otro modelo, con `review.md` y las decisiones de Diego (la regla lee ajustes del agente: va con revisión de seguridad). Evidencia: `review.md` (código: 3 hallazgos, seguridad: 1; revisó Opus 5.5, implementó Sonnet 5.5; C1 y S1 decididos por Diego y corregidos, C2 y C3 corregidos como delegados); `npm run check` con salida 0 y `openspec validate --all --strict` sin errores tras las correcciones.
- [x] 2.4 Probar `ia_dev setup` y `doctor` en una carpeta aislada (`HOME` y `CLAUDE_CONFIG_DIR` temporales): la regla queda instalada y `doctor` dice todo al día. Evidencia: con `HOME` y `CLAUDE_CONFIG_DIR` en una carpeta temporal, `setup --agente claude-code --yes` escribió 32 archivos; el `CLAUDE.md` instalado trae la regla «Autocompact» con la lectura acotada y `doctor` dio «Everything is up to date» (12 archivos al día); el `~/.claude/CLAUDE.md` real no cambió.
- [x] 2.5 `openspec validate --strict` y archivar el change en el mismo PR. Evidencia: `openspec archive` movió el change a `archive/2026-12-16-rq-023-aviso-de-contexto` y `openspec validate --all --strict` pasa.
- [x] 2.6 RQ-023 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila actualizada en este commit.
- [x] 2.7 PR con `Closes #116` y el CI en verde. Evidencia: PR #118, job `check` aprobado.
