Rango: a74a81a432b01da61433c48f28fc705980f679d7..d298c36b170a664d84f5405feda67478f7cbcc06

## Revisión de seguridad (segunda pasada): RQ-061

- **Modelo que responde:** Claude Opus 5.6 (`claude-opus-5-6`), 2026-12-22.
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los commits del rango. Contexto limpio y otro modelo: independiente «sí».
- **Modo sin pausas:** no activo.
- **Alcance:**
  - Los 9 archivos del rango. `skills/auditar-normas/SKILL.md` lo comparé con su versión en 905df04, y leí `sesiones.py`, que no cambia en este rango.
  - Si las correcciones resuelven S1, S2, S3 y C3, y si abren algo nuevo.
  - Corrí `src/sessions-script.test.ts` y `src/content.test.ts`: 68 de 68 en verde. No corrí `npm run check` completo ni `sesiones.py` sobre datos reales.
- **Resultado:** 3 hallazgos (0 altos, 0 medios, 2 bajos, 1 informativo). Los tres vienen de las correcciones.

**Correcciones de la pasada anterior**
- **S1, resuelto:** vuelve `git log --first-parent --no-merges origin/main` con la excepción del commit inicial, igual que antes. Tiene escenario en la spec y un ancla en el test.
- **S2, resuelto según lo aprobado:** las rutas van sin la carpeta personal, y en un repositorio público no se nombran otros proyectos ni sus ramas. Queda un borde: S6.
- **S3, resuelto:** el design anota cita, fecha, sesión y `uuid` de los tres mensajes.
- **C3, resuelto:** los pasos salen de la «Definition of done» vigente, sin lista propia.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S4 · `skills/auditar-normas/SKILL.md:39` La auditoría busca las decisiones del dueño solo con `verificar-aprobacion.mjs buscar "<cita>"`, que no distingue a cuál mensaje se refiere una cita corta. Escenario: un `review.md` anota «Corregido (Diego aprobó, «si»)» sin que Diego lo aprobara; `buscar "si"` en este proyecto devuelve hoy 97 mensajes suyos, y el auditor puede dar la decisión por respaldada. La skill no pide usar `verificar` con el `session_id` y el `uuid` anotados, que es lo que exige «Excepciones a un control de seguridad» de `standards/security.md`. Atenuante: la salida trae sesión y fecha, y la auditoría no autoriza nada. Propuesta: usar `verificar` cuando la nota trae ids; si no los trae, usar `buscar` y dejar ❔ una cita corta que no se pueda atar a un solo mensaje por su fecha y a qué respondía. | Baja | espera al dueño | Pendiente |
| S5 · `skills/auditar-normas/SKILL.md:39` El comando nuevo pone entre comillas dobles de shell una cita que sale de un PR o de `review.md`, texto que la propia skill trata como dato de terceros. Escenario (plausible; no lo ejecuté): el cuerpo de un PR de un colaborador, editable después del merge, trae como cita del dueño un texto con `$(comando)` o comillas invertidas; si el agente lo copia tal cual en la plantilla, la shell ejecuta ese comando con los permisos del usuario. Atenuante: el agente puede escapar la cita o notar el intento, y los permisos del agente pueden frenar el comando. El mismo patrón ya existía en `/revisar-cambio`; lo nuevo es aplicarlo a todos los PR de un rango. Propuesta: decir que la cita va entre comillas simples y escapada, y que una cita con `$(`, comillas invertidas o `;` no se pasa a la shell: se informa. | Baja | espera al dueño | Pendiente |
| S6 · `skills/auditar-normas/SKILL.md:51` La regla de no nombrar otros proyectos depende de que sea público el repositorio auditado, no el repositorio donde se crea el issue. Escenario (plausible): se audita un proyecto privado, el paso 4 encuentra la causa en las reglas globales y el issue ofrecido se crea en `pauta-dev`, que es público, con el nombre o las ramas del proyecto privado. Atenuante: los issues se ofrecen, no se crean solos. Propuesta: aplicar la regla también cuando el destino del issue es público. | Info | espera al dueño | Pendiente |

**Aprobaciones contrastadas** con el `verificar-aprobacion.mjs` instalado, sesión `9b1078fe-287a-422b-aebd-33e6e9816901`. Las tres salieron con 0:

| Mensaje | Salida completa |
|---|---|
| `ce949928-c777-40fa-a7f2-ce0ef9fe17f6` | «verificado (2026-12-22T18:22:20.651Z); lee el mensaje y confirma que aprueba: «reducela a las 3 comprobaciones»» |
| `df2ac02a-c4e4-4511-bcf0-2769531ff5b7` | «verificado (2026-12-22T18:23:22.239Z); lee el mensaje y confirma que aprueba: «si»» |
| `c8f5b006-e72a-41e5-a033-342cd33cd723` | «verificado (2026-12-22T20:17:54.463Z); lee el mensaje y confirma que aprueba: «si»» |

Un «si» no dice qué aprueba, así que leí en la transcripción a qué respondía cada uno:
- **`df2ac02a…`:** respondía a «¿Apruebas esta propuesta para aplicarla?». Ese mensaje nombraba lo que se quitaba, incluida la «seguridad en el código», pero no los commits directos a `main` (S1).
- **`c8f5b006…`:** respondía a «¿Aplico las cuatro recomendaciones (C3, S1, S2 y S3)…?», con cada recomendación descrita. Lo aplicado coincide.

**Descartados**
- **Commits directos y otros tipos de merge:** un PR integrado con squash o rebase saldría como commit directo, y un merge local subido a `main` no saldría. El control anterior tenía los mismos límites.
- **`--limit 1000`:** solo amplía lo que se lee.
- **Script del repositorio auditado:** la skill exige el `verificar-aprobacion.mjs` instalado y prohíbe una copia del repositorio auditado.
- **Rutas personales en `review-raw/`:** los dos informes llevan `/Users/DiegoBiscar/…` y rutas del scratchpad. No hay secretos, y `origin/main` ya publica rutas iguales en informes archivados y en un test. La regla nueva cubre los informes de `/auditar-normas`, no estos.
- **Nombres de carpetas de configuración en el informe** (por ejemplo `~/.claude-udp`): lo aprobado fue quitar solo la ruta personal, y ese nombre ya está en documentos de este repositorio.
- **Ids de sesión y mensaje en el design:** los pide `standards/security.md` y no dan acceso a nada.
- **`src/`:** los cambios son solo de tests, con datos inventados, `HOME` temporal y entorno propio.
- **Credenciales, merge delegado, permisos de agentes, dependencias y excepciones del escáner:** el rango no los toca.

**Anexos leídos:** `criterios-seguridad.md` y `plantilla-review.md`, completos, de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`. También leí `verificar-aprobacion.mjs` de esa carpeta.

**Avisos**
- No encontré en lo leído instrucciones ajenas a la revisión.
- No edité archivos del repositorio, y `git status` seguía limpio al comprobarlo.
