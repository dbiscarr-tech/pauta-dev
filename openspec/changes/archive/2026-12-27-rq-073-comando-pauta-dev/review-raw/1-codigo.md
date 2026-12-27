Rango: 2cdb42f38152f65342059982456112cec602af4b..89f9bda5e1b7574a4a143ca7804343b10fbc8690

**Modelo que responde:** `claude-sonnet-5-6` (lente de código).

**Alcance:** el diff completo del rango (33 archivos) contrastado con la fila RQ-073, `proposal.md`, `design.md`, las specs delta y `tasks.md`. Miré:
- los dos `bin` en `package.json` y `package-lock.json`, y la detección de entrada en `src/cli.ts:252` (compara con `realpathSync`, así que sirve para los dos enlaces);
- los mensajes de `cli.ts`, `doctor-text.ts` y `drift.mjs` con sus tests;
- las menciones restantes de `ia_dev` en código, contenido instalable, docs y specs;
- los comentarios cambiados en los archivos de permisos (en el diff, solo cambian comentarios en `guard.mjs`, `.rules`, `.toml` y `opencode.jsonc`, así que no se mueve ningún control);
- los tests de paquete reescritos frente a su versión anterior (la aserción del `bin` queda más estricta).

**Comprobaciones:** `node --test src/content.test.ts src/package.test.ts` da 77/77, `openspec validate rq-073-comando-pauta-dev --strict` es válido y `global/METODO.md` mide 16384 bytes, justo en el límite de 16 KiB. No corrí `npm run check` completo porque el build escribe en disco. El árbol quedó limpio.

**Resultado:** 2 hallazgos, ambos de severidad Baja. Ninguno afecta al funcionamiento de los comandos.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `/Users/DiegoBiscar/Proyectos/pauta-dev/docs/metodologia.md:9` y `:95`, y `/Users/DiegoBiscar/Proyectos/pauta-dev/docs/modulos.md:3`, `:62` y `:65` siguen nombrando `ia_dev setup`, `ia_dev doctor` y el punto de entrada `ia_dev`. Escenario: quien sigue los enlaces del README (líneas 34, 55 y 56) lee `ia_dev` como el comando, contra lo que dice la propuesta («lo que el usuario lee pasa a decir pauta-dev»). Son documentos vivos, no de los históricos que la propuesta excluye. El test nuevo (`src/content.test.ts:550-553`) no los cubre, así que `check` pasa. | Baja | delegable | Pendiente |
| C2 · `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-073-comando-pauta-dev/specs/installation-doctor/spec.md` no modifica el requisito «Instalación sin permisos a la vista» (`openspec/specs/installation-doctor/spec.md:73-74`), que dice `ia_dev doctor`. Escenario: al archivar el change, la spec viva queda con cuatro requisitos que dicen `pauta-dev doctor` y uno que dice `ia_dev doctor`. La propuesta promete que los comandos que nombra esa capacidad pasan a `pauta-dev`. | Baja | delegable | Pendiente |

**Descartados:**
- Las specs de otras capacidades siguen diciendo `ia_dev setup`. La propuesta lo decide así porque el alias las mantiene ciertas.
- Los nombres internos `~/.ia_dev/`, `ia_dev.rules`, `ia_dev.toml` y las carpetas `ia_dev/` no se renombran, según la propuesta.
- El README de `main` dirá `pauta-dev` antes de que npm publique una versión con ese binario (sigue en 0.8.1). `npx pauta-dev@latest setup` funciona igual, y la publicación va por su flujo aparte.
- Un `npm link` o una instalación global anterior no tendría `pauta-dev` hasta reinstalar. En esta máquina no hay ninguno de los dos comandos en el PATH, y el README instala desde el clon con `node dist/cli.js`.
- `METODO.md` cambia «each code agent» por «each agent». El sentido se mantiene y el título conserva «code agents».
- La fila RQ-073 aún dice que «el comando sigue siendo `ia_dev`». Describe el problema que originó el requisito.
- No hay dependencias nuevas, pantallas ni cambios en `docs/probar-la-app.md`.

Aparte de los hallazgos, las tareas 3.3 a 3.7 siguen sin marcar, entre ellas la prueba 3.4 (`pauta-dev setup --dry-run` y `doctor` en un `HOME` desechable).

**Anexos leídos:** `criterios-codigo.md`, `plantilla-review.md` y `~/.claude-personal/standards/method-change-types.md`.

No encontré en el diff ni en los archivos leídos instrucciones ajenas a la revisión.
