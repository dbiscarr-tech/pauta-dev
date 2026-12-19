## 1. Hook

- [x] 1.1 Tests y `agentes/claude-code/permisos/hooks/guard.mjs`: decide deny, ask o nada según la política y los casos de la spec — `node --test src/claude-permissions.test.ts`: 5 tests en verde
- [x] 1.2 `plugin.json` y `hooks.json` del plugin — test «the plugin runs that script on Bash and blocks when it fails»

## 2. Instalador

- [x] 2.1 `permisos` admite una carpeta (`desired.ts`, `agente.json`), con tests; `content.test.ts` comprueba que el hook cubre la misma política que `opencode.jsonc` — `npm run check`: 257 tests en verde

## 3. Documentación y verificación del estándar

- [x] 3.1 `README.md` y `GUIA.md`: qué se instala, qué no cubre, versiones y cómo apagarlo — secciones «Agent permissions» del README y fila de `~/.claude/` en GUIA.md
- [x] 3.2 «Agentes de código» (`standards/security.md`): comprobar que el diff no da credenciales ni push a `main` — el diff solo agrega un hook que restringe comandos: no toca credenciales, CI ni permite push a `main`

## 4. Cierre

- [x] 4.1 Tests de la lógica central (Definición de terminado, punto 1) — `src/claude-permissions.test.ts`, `desired.test.ts` y `content.test.ts`
- [x] 4.2 `npm run check` en verde — `npm run check` en verde
- [x] 4.3 `/revisar-cambio` (código y seguridad) y decisiones en `review.md` — `review.md`: código (Sonnet) y seguridad (Opus), sin filas pendientes
- [x] 4.4 `ia_dev setup` y `doctor` en un HOME y `CLAUDE_CONFIG_DIR` desechables; en una sesión de Claude Code de prueba, el hook pregunta, niega y bloquea al fallar, también en modo automático — 2026-12-19, 2.1.353: `setup` y `doctor` en carpeta desechable, sin `settings.json`; en sesiones `claude -p` en modo `auto` (plugin cargado con `--plugin-dir`): `git status` corre, `commit` y `plugin disable` quedan sin aprobación, `push --force` y `rm -rf` negados, hook roto bloquea, regla `deny` del usuario gana. El diálogo de confirmación interactivo no se vio.
- [x] 4.5 `openspec validate --strict` y archivar el change — validado y archivado en este commit
- [x] 4.6 RQ-029 ✅ en `docs/REQUIREMENTS.md` — fila marcada en este commit
- [ ] 4.7 PR con `Closes #20` y CI en verde
