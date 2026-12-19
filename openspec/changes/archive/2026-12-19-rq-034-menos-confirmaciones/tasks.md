## 1. Política de permisos

- [x] 1.1 Verificar en la documentación vigente de opencode, Codex y Gemini CLI cómo exceptuar las lecturas de `gh` — documentación leída el 2026-12-19 (design.md, «Decisions»); Codex y Gemini CLI siguen preguntando en todo `gh`
- [x] 1.2 Claude Code: quitar `git commit` y agregar la lista de lecturas en `guard.mjs`, con tests (también encadenadas, con `--show-token` y comando desconocido) — `src/claude-permissions.test.ts`
- [x] 1.3 opencode, Codex y Gemini CLI: la misma política, con sus tests — `src/content.test.ts` (políticas de opencode, Codex y Gemini CLI)
- [x] 1.4 `README.md`, `GUIA.md` y las notas de los agentes dicen la política nueva — `README.md` y `GUIA.md`; las notas de los agentes no nombraban los commits

## 2. Método

- [x] 2.1 Agregar en `global/METODO.md` cuándo seguir sin preguntar, con su test de ancla — viñeta «Do not ask for the rest» y su ancla en `src/content.test.ts`
- [x] 2.2 Seguridad («Verificación» de la entrada del catálogo): las acciones hacia afuera siguen pidiendo confirmación — `git push`, los `gh` que escriben y `kill` siguen en `ask`: casos de ambos tests

## 3. Definición de terminado

- [x] 3.1 Tests de la lógica central y del comportamiento clave — tests de 1.2, 1.3 y 2.1
- [x] 3.2 `npm run check` en verde — 264 tests, 0 fallos, y build
- [x] 3.3 `/revisar-cambio`: código y seguridad — `review.md`: código (Sonnet) y seguridad (Opus), todos los hallazgos con decisión
- [x] 3.4 Probar `ia_dev setup` y `doctor` en una carpeta desechable (sin `CLAUDE_CONFIG_DIR`) — 4 agentes, «Everything is up to date»; el hook instalado no responde a `git commit` ni a `gh pr view` y pregunta en `gh pr merge`
- [x] 3.5 `openspec validate --strict` y archivar el change — change archivado y `openspec validate --all --strict`
- [x] 3.6 RQ-034 en ✅ en `docs/REQUIREMENTS.md` — fila en ✅
- [x] 3.7 PR con `Closes #32` y CI en verde — PR #34, `check` en verde
