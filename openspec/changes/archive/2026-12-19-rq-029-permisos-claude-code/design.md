## Context

Ver proposal.md. Verificado en la documentación de Claude Code (2026-12-19): las reglas se evalúan deny, ask, allow; las `ask` y `deny` valen también en modo automático; las reglas no detienen `git -C . push`; un plugin en `~/.claude/skills/<nombre>/` se carga sin marketplace ni ajustes; un plugin no puede aportar reglas de permisos, solo hooks; un hook que falla deja pasar el comando salvo `onFailure: "block"`. Comprobado en la 2.1.353: con `CLAUDE_CONFIG_DIR` en una carpeta desechable, el plugin de su `skills/` aparece cargado.

## Goals / Non-Goals

**Goals:** la misma política en Claude Code, sin tocar la configuración del usuario.

**Non-Goals:** ser un límite de seguridad del sistema (no cubre `sh -c`, scripts ni alias); cambiar la política o la de otros agentes; controlar PowerShell u otras herramientas.

## Decisions

- **Plugin con hook, no reglas en `settings.json`.** Las reglas exigen fusionar JSON en un archivo con ajustes del usuario (código nuevo y riesgo de dañarlo). Documentar los pasos a mano (lo que se hace con Cursor) no garantiza nada.
- **Hook en Node.** `command: "node"` con `args: ["${CLAUDE_PLUGIN_ROOT}/hooks/guard.mjs"]`, sin shell. Node ya es requisito del instalador. Sin dependencias.
- **Qué analiza.** Corta la línea en comandos por `&&`, `||`, `;`, `|`, `&`, saltos de línea y `$()`, respetando comillas; en cada uno omite asignaciones de entorno, `command`, `nohup`, `timeout` y las opciones globales de `git`. Si cualquiera se niega, niega; si no, si cualquiera pide confirmación, pregunta.
- **Falla cerrado.** `onFailure: "block"`. Si `node` no está en el PATH de Claude Code, todo `Bash` queda bloqueado hasta arreglarlo o apagar el plugin.
- **Carpeta en `permisos`.** Si `origen` termina en `/`, `desired.ts` instala la carpeta con `addFolder`; no hay otro mecanismo nuevo.
- **Apagado.** `claude plugin disable pauta-dev-permisos@skills-dir`, o el perfil `base`.

## Arquitectura

La regla de la política vive en el hook (contenido que se instala); el dominio del instalador sigue puro: `desired.ts` solo suma la carpeta.

## Estándares

- **Seguridad:** `standards/security.md`, «Agentes de código: privilegios y entradas no confiables» (adoptado): los permisos por agente los instala `ia_dev setup`.
- **Entrega:** plan, respaldo y manifiesto de `ia_dev setup` sin cambios.

## Risks / Trade-offs

- Un administrador puede bloquear los plugins de la carpeta de skills: se omite en silencio. Se declara en el README.
- En versiones anteriores a la 2.1.295 un fallo del hook deja pasar el comando.
- La versión mínima que carga plugins desde skills no está documentada: se declara la probada.
- El analizador no es un shell completo; los límites se declaran y se prueban los casos comunes.

## Decisiones del dueño

- 2026-12-19: Diego aprobó la propuesta, con confirmación en cada `git commit` y bloqueo del comando si el hook falla.
- 2026-12-19: en la revisión de seguridad, Diego decidió que Claude Code niegue también `+refspec`, `--mirror` y `--force-w…` (más estricto que los otros agentes; borrar una rama con `:rama` sigue preguntando), pida confirmación para `claude plugin disable|uninstall` y cubra `find -exec` y `exec`; `eval` y las variables quedan como límite declarado.
