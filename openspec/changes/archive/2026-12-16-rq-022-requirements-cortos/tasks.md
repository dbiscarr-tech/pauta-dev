## 1. Specs

- [x] 1.1 Partir «Delegación a subagentes» (delta de `change-review`) y alinear el avance breve. Evidencia: 4 requirements (Encargo, Roles, Avisos y plazo, Integración y paralelismo; el de avisos lleva el alcance del avance breve), medidos entre 115 y 451 caracteres; mismas frases y escenarios (más 2 escenarios nuevos, uno por requirement sin escenario propio); `openspec validate rq-022-requirements-cortos --strict` válido. Implementó: Sonnet 5.5 (sesión).
- [x] 1.2 Partir «Uso del modo orquestador» (delta de `change-review`). Evidencia: «Cuándo usar», «Implementación», «Subida de modelo» y «Verificación», entre 246 y 360 caracteres; los 7 escenarios originales repartidos; validate válido. Implementó: Sonnet 5.5 (sesión).
- [x] 1.3 Partir «Calidad percibida de las pantallas» (delta de `ux-analysis`). Evidencia: «Criterios», «Visibilidad y una sola tarea» y «Evidencia», entre 330 y 492 caracteres; los 3 escenarios originales repartidos y uno nuevo para la frase del documento que se lee e imprime entero; validate válido. Implementó: Sonnet 5.5 (sesión).

## 2. Reglas

- [x] 2.1 Aclarar el avance breve en `global/METODO.md`, con test de ancla en `src/content.test.ts`. Evidencia: viñeta «Short progress» reescrita y test «limits the short progress to subagent notices and task closing»; `npm test` 233 de 233. Implementó: Sonnet 5.5 (sesión).
- [x] 2.2 Regla «un requirement = una regla, máximo 500 caracteres» en `rules.specs` de `openspec/config.yaml` y de `skills/nuevo-proyecto/plantillas/config.yaml`. Evidencia: ambos archivos y `openspec validate --all --strict`; los 3 avisos de más de 1000 caracteres desaparecen al archivar (las specs vivas cambian entonces). Implementó: Sonnet 5.5 (sesión).

## 3. Cierre (Definición de terminado)

- [x] 3.1 Tests de la lógica central y del comportamiento clave: el test de ancla de 2.1. Evidencia: `npm test` 233 de 233.
- [x] 3.2 `npm run check` en verde. Evidencia: `npm run check` (lint, typecheck, 233 tests y build) con salida 0.
- [x] 3.3 Revisión con `/revisar-cambio` por otro modelo, con `review.md` y las decisiones de Diego. Evidencia: `review.md` (código: 3 hallazgos, 1 Baja y 2 Info, todos delegables y corregidos; revisó Opus 5.5, implementó Sonnet 5.5); `npm run check` con salida 0 y `openspec validate --all --strict` sin errores tras las correcciones.
- [x] 3.4 Probar `ia_dev setup` y `doctor` en una carpeta aislada (`HOME` y `CLAUDE_CONFIG_DIR` temporales). Evidencia: `setup --agente claude-code --yes` escribió 32 archivos; el `CLAUDE.md` instalado trae la viñeta nueva de «Short progress» y `doctor` dio «Everything is up to date» (12 archivos al día); el `~/.claude` real no cambió.
- [x] 3.5 `openspec validate --strict` y archivar el change en el mismo PR. Evidencia: `openspec archive` (+11 requirements, −3) y `openspec validate --all --strict` pasa 13 de 13; quedan 11 avisos de longitud (los que se dejan) y desaparecieron los 3 de más de 1000 caracteres.
- [x] 3.6 RQ-022 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: fila actualizada en este commit.
- [x] 3.7 PR con `Closes #115` y el CI en verde. Evidencia: PR #119, job `check` aprobado.
