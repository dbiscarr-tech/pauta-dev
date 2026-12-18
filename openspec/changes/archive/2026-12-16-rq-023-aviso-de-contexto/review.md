# Revisiones de RQ-023

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente revisor (modelo `claude-opus-5-5`), 2026-12-16, sobre `main...adf3ed8`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code, sesión principal (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los 8 commits del rango y la evidencia de `tasks.md`.
- **Alcance:** `global/METODO.md` (viñeta «Model»), `openspec/config.yaml` y `skills/nuevo-proyecto/plantillas/config.yaml` (`guidance` de `apply`), `GUIA.md` (paso 4), `docs/metodologia.md` («Models»), `src/content.test.ts` (test de ancla) y `proposal.md`, `design.md` y `tasks.md` del change, contra D1 a D4. Preguntas: si la regla produce el aviso correcto en los casos que nombra el design (valor `auto`, valor distinto, desactivado, clave ausente, ajuste ilegible), si respeta D1 (solo verificar), D3 (al empezar) y D4 (silencio si no se lee), si las copias en `config.yaml`, `GUIA.md` y `docs/metodologia.md` dicen lo mismo, si el tipo «metodología o contenido» cuadra con el diff y si el test fallaría al quitar la regla. Se contrastó la ruta del ajuste con `~/.claude/settings.json` real (solo sus claves y `modelSettings`).
- **Resultado:** 3 hallazgos (0 altos, 1 medio, 0 bajos, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `global/METODO.md:42` la regla no dice qué hacer cuando el modelo en uso no tiene entrada en `modelSettings` (clave ausente), y su texto literal («check … that autocompact is on and set to `auto`; if not, tell the owner») lleva a avisar, contra lo que dice el riesgo 2 de `design.md` (sin la clave probablemente rige `auto`; el aviso es para un valor menor o desactivado). Escenario: el `settings.json` actual solo tiene `modelSettings.claude-sonnet-5-5.autoCompactWindow: "auto"`; una sesión con Opus (la de `/revisar-cambio`, o tras `/model opus`) o un subagente Haiku del modo orquestador lee el archivo, no encuentra `modelSettings.claude-opus-5-5` ni el de Haiku y avisa al dueño y sugiere `/autocompact auto` en cada sesión o encargo; con D4 leído al revés («no se puede leer» = clave ausente) calla, y dos agentes con la misma regla se comportan distinto. Tampoco dice si la verificación aplica a los subagentes (el design anota que no heredan el valor). Corregirlo exige elegir el comportamiento con la clave ausente y en subagentes | Media | espera al dueño | Corregido: la sesión principal verifica; clave ausente o ilegible, sin aviso; subagentes no verifican (decisión de Diego, 2026-12-16). |
| C2 · `openspec/config.yaml:51` y `skills/nuevo-proyecto/plantillas/config.yaml:52` la línea de `guidance` resume la regla sin «no cambiarlo tú» ni «callar si no se puede leer» (D1 y D4), y remite a «Model» de `~/.claude/CLAUDE.md`. Escenario: un agente que sigue solo la `guidance` de `apply` en un proyecto donde no lee `~/.claude/CLAUDE.md` (otro agente con otra ruta de reglas) no tiene D1 ni D4 a la vista. Sin error hoy: la remisión cubre el caso normal | Info | delegable | Corregido (delegado): la `guidance` de los dos `config.yaml` repite las condiciones de la regla. |
| C3 · `proposal.md` («What Changes» e «Impact») sigue diciendo que la regla va también en `global/CLAUDE.md` y que se alinea `README.md`, y describe el ajuste como «activo y fijado» sin nombrar `auto`; la evidencia de las tareas 1.1 y 1.3 explica por qué no se tocaron, y D2 fija `auto`. Escenario: quien lee el change archivado ve en `proposal.md` dos archivos en «Impact» que el diff no cambia | Info | delegable | Corregido (delegado): `proposal.md` alineado con lo implementado. |

- **Descartados:**
  - Ruta del ajuste: `modelSettings.<modelo>.autoCompactWindow` coincide con el `~/.claude/settings.json` real (`claude-sonnet-5-5` → `"auto"`).
  - Tipo del change: «metodología o contenido» cuadra con el diff (reglas, plantilla, documentación y un test de ancla; sin código de app).
  - Test de ancla: falla si se quita la regla o la prohibición de cambiar el ajuste (anclas `**Autocompact**`, `autoCompactWindow`, `/autocompact auto`, `Do not change the setting yourself`). No cubre la línea de los `config.yaml`, como tampoco las otras líneas de `guidance`; no se reporta.
  - Remisión a «Model» de `~/.claude/CLAUDE.md` en los `config.yaml`: sigue el patrón de la línea anterior («Flujo» de `~/.claude/CLAUDE.md`) y la viñeta existe en el `METODO.md` instalado.
  - `README.md` sin cambios: no describe el flujo ni el modelo (evidencia de 1.3).
  - D3 frente a «Al empezar a aplicar» de la `guidance`: no se contradicen; con `/clear` entre tareas, cada aplicación empieza una sesión.
  - Precedencia de `settings.local.json` o de los ajustes del proyecto sobre `modelSettings`: no se pudo confirmar que Claude Code los combine para esta clave; se descarta por no verificable.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente revisor (modelo `claude-opus-5-5`), 2026-12-16, sobre `main...adf3ed8`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code, sesión principal (modelo `claude-sonnet-5-5`).
- **Alcance:** la regla nueva de `global/METODO.md:42` y su copia en los `config.yaml`, porque hace que el agente lea los ajustes del propio usuario y sugiera un comando. Preguntas: si el agente escribe en los ajustes o ejecuta el comando por su cuenta, si la regla da credenciales o permisos nuevos, si algún texto externo puede dirigir la acción, y qué expone la lectura.
- **Resultado:** 1 hallazgo (0 altos, 0 medios, 1 bajo, 0 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `global/METODO.md:42` la regla pide leer `settings.json` sin acotar la lectura a la clave que interesa (plausible). Escenario: un usuario con `env` en `settings.json` (p. ej. un token en `env.GITHUB_TOKEN`, que Claude Code admite) y un agente que cumple la regla con `cat ~/.claude/settings.json` al empezar cada sesión: el valor entra al contexto y a la transcripción de cada sesión. Con el `settings.json` actual del dueño no pasa (solo tiene `model`, `modelSettings`, `switchModelsOnFlag` y `theme`), y el método ya prohíbe guardar credenciales en archivos; por eso es Baja. Corrección propuesta: «read only that key (e.g. `jq '.modelSettings'`)» en la regla | Baja | espera al dueño | Corregido: lee solo la clave (`jq '.modelSettings'`) y no cita el resto (decisión de Diego, 2026-12-16). |

- **Descartados:**
  - Escritura en los ajustes: la regla prohíbe cambiar el ajuste («Do not change the setting yourself») y el test lo ancla; el comando `/autocompact auto` solo se sugiere al dueño (D1).
  - Credenciales y `main`: el diff no da credenciales, permisos de agente ni push.
  - Texto externo: la lectura es del archivo de ajustes del propio usuario, no de un issue, correo o página; nada se ejecuta a partir de lo leído.
  - Dependencias: el diff no agrega ninguna.
