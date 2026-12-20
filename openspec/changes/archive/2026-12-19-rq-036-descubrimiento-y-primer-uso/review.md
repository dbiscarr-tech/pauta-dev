# Revisiones de RQ-036

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...c03fd0f`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** los 13 archivos del diff contra la fila de RQ-036, proposal, design, deltas y tasks.
- **Resultado:** 5 hallazgos (1 medio, 3 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `skills/nuevo-proyecto/SKILL.md`: en una carpeta con reglas en `CLAUDE.md` no se escribe la regla de aprobación en ningún archivo del proyecto. Escenario: otra sesión propone el primer change sin `Aprobado:`. | Media | espera al dueño | Corregido: la regla va también en la plantilla de `openspec/config.yaml`; si ya existía, se avisa y se ofrece |
| C2 · `skills/nuevo-proyecto/SKILL.md`: un descubrimiento que ya existe queda sin las preguntas ni la línea `Aprobado:`. | Baja | delegable | Corregido (delegado): se agregan al final, si no hay changes archivados |
| C3 · `plantillas/AGENTS.md`: la exención son los «changes archivados», así que a una app con código y sin ellos se le exige. El proposal habla de proyectos con changes y de proyectos nuevos. | Baja | espera al dueño | Corregido: se exime a los proyectos con código o changes |
| C4 · `skills/disenar-interfaz/SKILL.md`: pedía «pasos», que la tabla no tiene, y no preparaba una cuenta sin registros. | Baja | delegable | Corregido (delegado) |
| C5 · `src/content.test.ts`: faltaban anclas para `standards/ui.md`, la exención y «no hay umbral». | Info | delegable | Corregido (delegado) |

Tras los cambios delegados: `npm run check` en verde.

- **Descartados:** `AGENTS.md` existente sin reglas del proyecto y carpeta nueva quedan cubiertos; el texto no depende de Claude Code; la regla fuera de `METODO.md` y sin control técnico está en `design.md`.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...c03fd0f`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`).
- **Alcance:** la puerta de aprobación, la tarea de primer uso y datos privados en el repositorio público.
- **Resultado:** 3 hallazgos (1 bajo, 2 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `plantillas/AGENTS.md`: basta una fecha en `Aprobado:`, la haya puesto quien sea. Escenario: un clon trae el documento ya «aprobado» y el agente propone el change. | Baja | espera al dueño | Corregido: al completar, una fecha que ya venía se confirma con el dueño; fuera de la skill queda como límite declarado |
| S2 · `plantillas/AGENTS.md`: la regla no dice que es una norma de conducta ni sus límites. | Info | espera al dueño | Corregido: la regla dice que es norma de conducta y qué no detecta |
| S3 · `skills/disenar-interfaz/SKILL.md`: en una app que solo entra con un proveedor externo, el «usuario nuevo» podría ser una cuenta real. Plausible. | Info | espera al dueño | Corregido: solo cuentas de prueba locales; sin ellas no se recorre |

- **Descartados:** sin escrituras que debiliten «solo en local»; sin cambios en modo automático, credenciales, push, merge o subagentes; el aprobador tiene nombre; sin datos personales ni dependencias nuevas.

Tras las correcciones decididas: `npm run check` en verde.
