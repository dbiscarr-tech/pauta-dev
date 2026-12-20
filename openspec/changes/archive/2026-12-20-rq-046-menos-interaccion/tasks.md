# Tasks

## 1. Regla y catálogo

- [x] 1.1 Test de anclas de la regla y del aviso en `src/content.test.ts`; se comprueba viéndolo en rojo
  - Evidencia: test «METODO.md and the catalog carry the one-action-per-command rule…», en rojo antes de la regla (`METODO.md keeps "**One action per command**"`)
- [x] 1.2 Viñeta «One action per command» y el aviso de sesión larga (en «Model») de `global/METODO.md`; se comprueba con el test de anclas
  - Evidencia: viñeta «One action per command» y aviso en «Model» de `global/METODO.md`; test de anclas en verde
- [x] 1.3 Entrada «Un comando por acción» en «Agentes de código» de `standards/security.md`; se comprueba con el test de anclas, que es su verificación
  - Evidencia: entrada «Un comando por acción» en `standards/security.md`; test de anclas en verde (53 de 53 en `content.test.ts`)

## 2. Cierre

- [x] 2.1 Tests de la lógica central y del comportamiento clave: cada escenario de la spec contrastado con su ancla
  - Evidencia: commit y push en comandos aparte, línea literal sola, `--body-file`, «no evita la confirmación del hook», aviso a ~100 llamadas «when closing a task» y «el dueño decide `/clear`» tienen ancla en `content.test.ts`; «sesión corta sin aviso» no tiene ancla propia: es el umbral de ~100 llamadas de la misma frase; «dos acciones independientes» queda cubierto por «never chained»
- [x] 2.2 `npm run check` en verde
  - Evidencia: `npm run check` en verde: lint, typecheck, test (285 de 285) y build
- [x] 2.3 `/revisar-cambio` (código y seguridad, porque cambia reglas) en contexto limpio
  - Evidencia: `review.md`: código (Sonnet) y seguridad (Opus) en contexto limpio e independientes; 6 hallazgos, todos con decisión (C1-C5 corregidos de forma delegada; S1 corregido con la opción 1 del dueño); `npm run check` en verde tras las correcciones
- [x] 2.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
  - Evidencia: home desechable con `env -i`: `setup --agente claude-code` escribe 42 archivos, `doctor` dice «Everything is up to date» y la viñeta y el aviso quedan en el `CLAUDE.md` instalado
- [x] 2.5 `openspec validate --strict` y archivar el change
  - Evidencia: `openspec validate --strict` válido; change archivado en `openspec/changes/archive/2026-12-20-rq-046-menos-interaccion`
- [x] 2.6 RQ-046 en ✅ en `docs/REQUIREMENTS.md`
  - Evidencia: fila RQ-046 en ✅; la medición del efecto queda como RQ-047 (#68), por decisión del dueño (2026-12-20)
- [ ] 2.7 PR con `Closes #67` y CI en verde
