# Proposal

Tipo: metodología o contenido

## Why

RQ-054 (#85). La auditoría de IA del 2026-12-21 (`docs/auditoria-ia-2026-12-21.md`, hallazgo A3) mostró que el mínimo privilegio es casi todo norma de conducta y que el hook se evade con formas baratas: probó que `xargs git`, `eval "git push -f …"`, `$(echo git) push -f …`, `G=git; $G push -f …` y `git -c alias.p=push p --force …` devuelven «sin opinión», igual que `git reset --hard`, `git clean -fdx`, `git branch -D` y `npm publish`. Hoy la defensa efectiva es el modo de permisos de Claude Code (las 5 sesiones recientes corren en `auto`), que las reglas no nombran. Decisión de Diego (2026-12-21): las reglas van **solo en el hook**, sin tocar `settings.json`; se mantiene que `setup` no modifica esa configuración.

## What Changes

- El hook `guard.mjs` pregunta ante las evasiones baratas: `git -c alias.*`, un programa que sale de una expansión (`$(…)`, `$VAR`, comillas invertidas) en la posición del comando, `eval`, `xargs` seguido de `git`, `gh`, `rm` o un gestor de paquetes, y `sh|bash|zsh|dash -c`.
- Pregunta ante `git reset --hard`, `git clean` (salvo `-n` o `--dry-run`), `git branch -D` (y `--delete --force`) y `npm publish`.
- `standards/security.md` declara el modo de permisos admitido («default o auto; nunca bypass») y que la seguridad descansa en él y en el clasificador de Claude Code, que el hook no reemplaza; y corrige la frase de la excepción de push de RQ-052: no la pregunta el hook, la decide el modo de permisos.
- Tests de cada forma que pregunta y de las parecidas que siguen sin preguntar.

Fuera de alcance: `rm -r`, `curl`, `permissions.deny` y `ask` en `settings.json` (descartado por Diego) y el token de `gh` de grano fino (es un control real, fuera del texto, y queda anotado como recomendación no implementada).

## Capabilities

### New Capabilities

### Modified Capabilities
- `agent-permissions`: el hook pregunta ante evasiones baratas y ante acciones destructivas o de publicación locales.

## Impact

- `agentes/claude-code/permisos/hooks/guard.mjs` y `src/claude-permissions.test.ts`.
- `standards/security.md` y `src/content.test.ts`; `global/METODO.md` no se toca (el margen frente a los 32 KiB es de unos 20 bytes; RQ-058 lo resuelve).
- **Depende de RQ-053 (#91):** ambos editan `guard.mjs`. Las tareas de código se aplican después de fusionar #91 y traer `main` a esta rama.
- Toca permisos de agentes: lleva revisión de seguridad. Costo de velocidad: casi nulo; solo acciones raras o destructivas, ningún `ask` en el camino común.
