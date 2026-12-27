Rango: 2cdb42f38152f65342059982456112cec602af4b..89f9bda5e1b7574a4a143ca7804343b10fbc8690

## Revisión de seguridad

- **Quién:** Claude Code, contexto limpio (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** no activado.
- **Implementó:** Claude Sonnet 5.6, según los `Co-Authored-By` de los 5 commits del rango. `tasks.md` no anota otro modelo.
- **Alcance:** los 33 archivos del diff. Preguntas revisadas:
  - si algún control de permisos, hook o aprobación cambia de comportamiento o distingue el comando por nombre;
  - si la publicación o `npx` pasan a ejecutar algo distinto;
  - si las reglas debilitan un control;
  - si se debilitó algún test.
- **Resultado:** sin hallazgos (0 altos, 0 medios, 0 bajos, 0 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| (ninguno) | — | — | — |

### Qué se comprobó

- **Permisos y hooks, comparados con la versión anterior:**
  - En `guard.mjs`, `ia_dev.rules`, `ia_dev.toml`, `opencode.jsonc`, `verificar-aprobacion.mjs` y `sesiones.py` solo cambian comentarios o docstrings.
  - En `drift.mjs` cambian comentarios y el texto del aviso. Siguen iguales la configuración segura de git, la validación del commit de 12 hexadecimales, la ausencia de shell y el silencio ante fallos.
- **Nombre del comando en los permisos:** ninguna regla ni hook del repositorio distingue `ia_dev` de `pauta-dev`. Ejecuté el guard del rango con los dos nombres:
  - `ia_dev setup --yes` y `pauta-dev setup --yes` no devuelven decisión, los dos igual.
  - `npx ia_dev setup`, `npx pauta-dev setup` y `npx pauta-dev@latest setup` piden confirmación.
- **Rutas internas:** `~/.ia_dev/manifiesto.json` no se renombra. El instalador, `drift.mjs`, `verificar-aprobacion.mjs` y `sesiones.py` siguen leyendo el mismo archivo, así que no se pierde el registro ni la búsqueda de aprobaciones.
- **Reglas y estándares:** solo cambia el nombre del comando, salvo «each code agent» → «each agent» en la línea 3 de `global/METODO.md`, que no altera ningún control.
- **Publicación:**
  - `.github/` no cambia. `release.yml` sigue con tag `v*`, OIDC, procedencia y sin token guardado.
  - No hay scripts de instalación ni dependencias nuevas. `npm audit --omit=dev --audit-level=high`: 0 vulnerabilidades.
- **`npx pauta-dev`:** los dos binarios apuntan a `dist/cli.js`. En el registro, `pauta-dev` 0.8.1 es de `dbiscarr`.
- **Tests:** `package.test.ts`, `content.test.ts` y `claude-drift.test.ts`: 85/85. No corrí el `npm run check` completo. La aserción de `bin.ia_dev` que se quitó queda cubierta por el `deepEqual` de las dos entradas.
- **Aprobaciones del dueño:** no hay ninguna anotada en `design.md` ni `tasks.md`, y `review.md` no existe en el rango; por eso no corrí el verificador.

### Descartados

- **`npx ia_dev` y ocupación del nombre:** `ia_dev` no existe en npm (E404 en `npm view`). Quien escriba `npx ia_dev setup` sin tenerlo instalado pediría un paquete ajeno si alguien registrara ese nombre; no comprobé si npm lo permitiría. Es anterior al diff, que lo reduce porque reglas y documentación pasan a nombrar `pauta-dev`. Ningún documento vigente enseña `npx ia_dev`, y el guard pide confirmación. Aclarar en `README.md:63` que el alias vale solo para el comando instalado sería endurecimiento opcional.
- **`npx pauta-dev` sin `@latest` (`README.md:101`, `doctor`):** npx prefiere un binario local o global con ese nombre, y uno plantado en un proyecto ajeno se ejecutaría. Ya pasaba antes (lo vi en `libnpmexec` de npm 11.21.3), y el diff no lo empeora. La instalación documentada usa `@latest`.
- **Colisión del binario `pauta-dev` en el PATH:** es el nombre del paquete propio; no hay un escenario concreto de ataque.
- **`dist/e2e-rq028/` en el paquete local:** `npm pack --dry-run` en este clon lista 6 archivos `CLAUDE.md`/`AGENTS.md` de esa carpeta. Son restos locales de `dist/`, ajenos al diff. `release.yml` compila desde un checkout limpio, así que no deberían publicarse. No leí su contenido.

### Fuera de esta lente

La 0.8.1 publicada solo expone `ia_dev`, y `package.json` sigue en 0.8.1. El comando `pauta-dev` instalado desde npm existirá solo desde la próxima versión; hasta entonces, un aviso que diga `pauta-dev setup` puede dar «command not found» en quien tenga la 0.8.1. No es un problema de seguridad.

### Límites

- No revisé la configuración personal de permisos del dueño, fuera del repositorio. Si tiene reglas propias que nombren `ia_dev`, no cubrirían `pauta-dev`.
- Hice consultas de solo lectura al registro de npm (`npm view`, `npm audit`). No instalé nada ni edité archivos del repositorio.
- Ningún archivo leído pidió algo ajeno a la revisión.

### Anexos leídos

- `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `plantilla-review.md`
- `AGENTS.md` y `CLAUDE.md` del repositorio
- La fila RQ-073 de `docs/REQUIREMENTS.md`
- `proposal.md`, `design.md`, `tasks.md` y las dos specs de `/Users/DiegoBiscar/Proyectos/pauta-dev/openspec/changes/rq-073-comando-pauta-dev/`
- «Dependencias» y «Publicación de paquetes» de `/Users/DiegoBiscar/Proyectos/pauta-dev/standards/delivery.md`
