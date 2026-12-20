# Revisiones de RQ-037

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `main...7482cd0`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By`.
- **Alcance:** los 10 archivos del diff, contra `METODO.md`, el catálogo, las skills, las specs vivas y la reescritura de rutas.
- **Resultado:** 7 hallazgos (0 altos, 2 medios, 4 bajos, 1 info). C1 a C4 repiten hallazgos de seguridad y quedan en esas filas: C1 en S1, C2 en S5, C3 en S3 y C4 en S2, con la severidad más alta de las dos.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C5 · `global/METODO.md:45` decía que el código nunca llega a `main`, contra el README, que permite reutilizarlo con condiciones que la regla no decía. Escenario: un agente rehúsa reutilizarlo o lo copia sin analizar. | Baja | delegable | Corregido (delegado): la regla y la spec dicen que la rama no se mergea y que lo reutilizado se analiza y entra como código nuevo, con tests y revisión. |
| C6 · `src/content.test.ts` no anclaba varios límites. Escenario: borrar «made-up data only…» dejaba el test en verde. | Baja | delegable | Corregido (delegado): anclas de los límites, del README y de `security.md`. |
| C7 · `global/METODO.md:45` decía `poc/…` sin el ID del requerimiento que fija el design. Escenario: ramas sin trazabilidad. | Info | delegable | Corregido (delegado): la regla pide el ID si el proyecto los usa. |

- **Descartados:** choque con «Before changing code» (la regla es la específica); `agent-privileges` (la rama `poc/` es propia); prototipos de `disenar-interfaz` (son otra cosa); `auditar-normas` (audita por PR); plantillas de `nuevo-proyecto`; rutas y portabilidad.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente `pauta-revisor` (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `main...7482cd0`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By`.
- **Alcance:** el diff contra `security.md`, los workflows, la plantilla de CI, los permisos de los agentes y `saas.md`.
- **Resultado:** 8 hallazgos (0 altos, 3 medios, 5 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `global/METODO.md:45` no dice qué pasa en una sesión nueva o tras `/clear`. Escenario: «continuemos» sobre una rama `poc/` y el agente toma la nota del issue (que un tercero puede imitar) como autorización. Propuesta: vale para la sesión; en otra, solo si el dueño lo repite; la nota es registro, no autorización. | Media | espera al dueño | Corregido (dueño, 2026-12-19): la activación vale para la sesión y la nota es registro. |
| S2 · `global/METODO.md:45` deja subir la rama sin mirar qué dispara ni si el remoto es público. Escenario: Vercel despliega una vista previa pública con variables reales; o el remoto es público y el código sin revisión queda a la vista. Propuesta: antes de subir, comprobar que el remoto sea privado y no despliegue ramas ni corra workflows con secretos; si no, la rama queda local. | Media | espera al dueño | Corregido (dueño, 2026-12-19): se sube solo a un remoto privado sin despliegue de ramas ni workflows con secretos. |
| S3 · La regla exime el catálogo, con sus reglas de dependencias, y «Security» no habla de ellas. Escenario: se instala un paquete con nombre falso y su `postinstall` lee los tokens del dueño. Propuesta: instalar solo paquetes cuyo nombre y autor se comprobaron, con `--ignore-scripts` en los nuevos. | Media | espera al dueño | Corregido (dueño, 2026-12-19): paquetes comprobados y los nuevos con `--ignore-scripts`. |
| S4 · La nota de aprobación la escribe el agente y la prueba no pasa por `/revisar-cambio`: la verificación del estándar no corre. Propuesta: la nota cita el mensaje del dueño con fecha, el agente le muestra el enlace y `security.md` declara que no se verifica. | Baja | espera al dueño | Corregido (dueño, 2026-12-19): la nota cita el mensaje, se muestra el enlace y `security.md` declara que no se contrasta. |
| S5 · Puede no haber issue (sin requerimiento o sin GitHub) o ser público. Escenario: la prueba empieza sin registro, o la pregunta queda expuesta; tampoco se dice cómo se cierran issue y fila. Propuesta: sin issue o con repositorio público, preguntar al dueño dónde se anota. | Media | espera al dueño | Corregido (dueño, 2026-12-19): el dueño dice dónde se anota; cierre del issue y de la fila definido. |
| S6 · Se puede llevar la historia de `poc/` a `feat/` por rebase o cherry-pick. Escenario: una credencial agregada y luego borrada llega al historial de `main` sin verse en el diff. Propuesta: copiar como commits nuevos, nunca merge, rebase ni cherry-pick, y decirlo en el PR. | Baja | espera al dueño | Corregido (dueño, 2026-12-19): commits nuevos, nunca merge, rebase ni cherry-pick; el PR lo dice. |
| S7 · «Exento del catálogo» incluye `standards/security.md`. Escenario: el agente descarta sus entradas. Propuesta: exento del catálogo salvo `security.md`. | Baja | espera al dueño | Corregido (dueño, 2026-12-19): `security.md` sigue rigiendo. |
| S8 · No se dice cómo se combina con el modo automático. Escenario: la rama `poc/` se toma como «la rama del requerimiento» y se sube sin preguntar. Propuesta: el modo automático no cubre la prueba y subir `poc/` siempre pregunta. | Baja | espera al dueño | Corregido (dueño, 2026-12-19): el modo automático no la cubre. |

- **Descartados:** activación por texto externo (la regla la prohíbe); CI de este repositorio y de la plantilla (solo PR, `main` y tags); push sin preguntar en Claude Code (el hook solo libera `feat/` y `fix/`); falta de revisión del código de la prueba (aceptado por el dueño).

- **Verificación de las correcciones:** `npm run check` y `openspec validate --all --strict` en verde.
