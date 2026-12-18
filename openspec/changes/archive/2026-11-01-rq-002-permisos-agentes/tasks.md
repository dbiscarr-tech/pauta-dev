# Tasks

## 1. Permisos

- [x] 1.1 Codex: `agentes/codex/ia_dev.rules` con la política común (`prompt` y `forbidden`) y `permisos` en `agentes/codex/agente.json` (destino `{dir}/rules/ia_dev.rules`); sintaxis contrastada con la documentación oficial de Codex.
  - Evidencia: `agentes/codex/ia_dev.rules` (`prompt` para `git commit`, `git push`, `gh`, `kill`, `pkill` y `killall`; `forbidden` para `git push --force`/`-f` y `rm -rf`/`-fr`; con los `match` y `not_match` que Codex valida al cargar) y `permisos` en `agentes/codex/agente.json`. Sintaxis de https://learn.chatgpt.com/docs/agent-configuration/rules (leída el 2026-11-01). Implementó Sonnet 5.5 (sesión; contenido y configuración).
- [x] 1.2 Gemini CLI: `agentes/gemini-cli/ia_dev.toml` con la política común (`ask_user` y `deny`, con prioridades) y `permisos` en `agentes/gemini-cli/agente.json` (destino `{dir}/policies/ia_dev.toml`); sintaxis contrastada con la documentación oficial de Gemini CLI.
  - Evidencia: `agentes/gemini-cli/ia_dev.toml` (`ask_user` con prioridad 100 y `deny` con 900; `commandRegex` para `--force`/`-f` en cualquier posición, probada con 12 comandos) y `permisos` en `agentes/gemini-cli/agente.json`. Sintaxis de https://geminicli.com/docs/reference/policy-engine/ (leída el 2026-11-01). Se usó una regla por prefijo (la lista en `commandPrefix` está en el esquema pero sin ejemplo). Implementó Sonnet 5.5 (sesión).
- [x] 1.3 Cursor, Windsurf y Copilot (CLI): notas en su `agente.json` con la razón por la que no se instalan; tabla y límites (prefijo del comando, lectura de `~/.claude/`) en `README.md`; fila de `docs/REQUIREMENTS.md` con el alcance final.
  - Evidencia: notas en `agentes/cursor|copilot|windsurf/agente.json`; `README.md` (tabla de agentes y las secciones «Permisos de los agentes» y «Permisos de los demás agentes», con los límites y lo no probado); fila RQ-002 de `docs/REQUIREMENTS.md` con el alcance final. Implementó Sonnet 5.5 (sesión).

## 2. Cierre

- [x] 2.0 Tests: `src/content.test.ts` comprueba que los permisos de Codex y Gemini CLI contienen las mismas acciones que `opencode.jsonc`, y que `ia_dev setup --dry-run` incluye sus archivos de permisos y no toca la configuración del usuario.
  - Evidencia: `src/content.test.ts` (dos tests de política: strictest-wins en Codex y prioridad más alta en Gemini, con 15 comandos) y `src/cli.test.ts` (instala en una carpeta temporal y deja intactos `config.toml` y `settings.json`; el recordatorio de permisos pasa a Cursor). Cinco mutaciones en una copia (deny bajo ask, regex de `--force` rota, `forbidden`→`prompt`, sin `-f`, sin `gh`) hacen fallar los tests.
- [x] 2.1 `npm run check` en verde.
  - Evidencia: `npm run check` exit 0 (158 tests).
- [x] 2.2 `/revisar-cambio` (con revisión de seguridad: es política de permisos) por un agente o modelo distinto del que implementó; registrar en `review.md`.
  - Evidencia: `review.md` (subagente Opus 5.5, independiente; implementó Sonnet 5.5 en la sesión): revisión de código con 5 hallazgos (1 Media, 3 Bajos, 1 Info) y de seguridad con 3 (1 Alta, 1 Media, 1 Baja); S1, S2 y S3 por decisión de Diego, C1, C2, C4 y C5 delegados, C3 trasladando los commits a la rama correcta; `npm run check` exit 0 con 158 tests.
- [x] 2.3 Probar con `node dist/cli.js setup --agente codex --agente gemini-cli --dry-run` y una instalación en una carpeta temporal (`CODEX_HOME` y `GEMINI_CLI_HOME`), comprobando el plan y los archivos; usar `codex execpolicy check` si `codex` está disponible, y dejar constancia de que no se probó contra el agente real si no.
  - Evidencia: con `HOME`, `CODEX_HOME` y `GEMINI_CLI_HOME` apuntando a una carpeta temporal, `--dry-run` y la instalación con `--yes` (exit 0) crean `rules/ia_dev.rules` y `policies/ia_dev.toml`, y `config.toml` y `settings.json` quedan intactos. No se probó contra Codex ni Gemini CLI reales (no están instalados) ni con `codex execpolicy check` (no disponible); queda dicho en el README.
- [x] 2.4 `openspec validate --all --strict` y archivar el change en el mismo PR.
  - Evidencia: `openspec validate --all --strict` en verde; change archivado.
- [x] 2.5 RQ-002 en ✅ en `docs/REQUIREMENTS.md`.
  - Evidencia: RQ-002 en ✅ en `docs/REQUIREMENTS.md`.
- [ ] 2.6 PR con `Closes #54` y CI en verde.
