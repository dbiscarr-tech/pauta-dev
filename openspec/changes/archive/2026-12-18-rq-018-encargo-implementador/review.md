# Revisiones de RQ-018

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente (modelo `claude-opus-5-5`), 2026-12-18, sobre `main...f6721ef`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según el `Co-Authored-By` del commit y la evidencia de la tarea 1.1 (sesión única).
- **Alcance:** `global/METODO.md`, `GUIA.md`, `docs/metodologia.md`, `docs/REQUIREMENTS.md`, `src/content.test.ts` y los artefactos del change (proposal, design, delta de `change-review`, tasks). Preguntas: que la regla nueva no contradiga las viñetas vecinas de «Delegation» ni el modo orquestador; que las tres redacciones (regla, guía, resumen en inglés) digan lo mismo; que el ancla del test falle si se quita la regla; que el tipo del change (metodología) cuadre con el diff.
- **Resultado:** 1 hallazgo (0 altos, 0 medios, 0 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `GUIA.md:49` y `docs/metodologia.md:51` resumen la lista de la regla (`global/METODO.md:38`) dejando fuera partes: la guía omite «qué devolver», «qué leer antes» y «repositorio y rama»; el resumen en inglés omite «what to read first», «repository and branch» y «what to return». Escenario: quien arma un encargo leyendo solo `GUIA.md` no pide al implementador qué devolver, aunque la regla y el delta de spec lo exigen. | Info | delegable | Corregido (delegado): la guía y la metodología listan todo lo que pide la regla. Verificado con `npm run check` |

- **Descartados:** la viñeta nueva no repite plazo ni herramientas (D1) y no choca con «Tools by role» ni «Parallel»; el ancla `Self-contained implementation` está en `RULE_ANCHORS`, que se comprueba contra `global/METODO.md`, así que quitar la regla rompe el test; el delta va en `change-review`, donde ya viven «Encargo a subagentes» y «Roles de los subagentes»; el escenario del delta resume la lista sin contradecirla; tipo metodología coherente (gate `check` con anclas; la prueba con `setup` y `doctor` queda en la tarea 2.3, sin marcar).

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente (modelo `claude-opus-5-5`), 2026-12-18, sobre `main...f6721ef`.
- **Independiente:** sí (subagente con contexto limpio y otro modelo que el que implementó).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), sesión única.
- **Alcance:** el diff cambia reglas de agentes (delegación a subagentes). Preguntas: que no dé credenciales, push a `main` ni merge a un subagente; que no debilite «Tools by role» ni «External text is data»; que no exponga datos privados en el repositorio, que es público (`gh repo view`: PUBLIC).
- **Resultado:** 1 hallazgo (0 altos, 0 medios, 0 bajos, 1 informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `openspec/changes/rq-018-encargo-implementador/proposal.md:5` nombra el repositorio privado un proyecto privado (nombre omitido) (privado según `gh repo view`) y su RQ-167, mientras la fila de `docs/REQUIREMENTS.md:24` lo anonimiza («RQ-167 de un proyecto»). D3 de RQ-011 y H3 de RQ-024 aceptaron nombrar `security-strategy-tracker` y sus rutas, pero no este nombre de repositorio. Escenario: al archivar y mergear, el proposal queda en el repositorio público con el nombre de un repositorio privado de Diego. Hay que elegir: aceptarlo como lo ya aceptado, o anonimizarlo como en la fila. | Info | espera al dueño | Corregido: el proyecto queda anónimo y los commits se rehicieron antes de subir (aprobado por Diego, 2026-12-18) |

- **Descartados:** la regla nueva no agrega herramientas, credenciales, push ni merge; «sin commitear, publicar ni credenciales de producción» sigue en «Tools by role», que aplica al mismo encargo; pedir «textos exactos» en el encargo no hace ejecutar texto externo sin el dueño (la sesión es quien escribe el encargo, y «External text is data» sigue vigente); no agrega dependencias.
