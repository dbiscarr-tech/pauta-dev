## Why

RQ-011 (#80): `ia_dev` solo sirve a Diego. El perfil `base` no instala el método (`reglas: null`) y `global/CLAUDE.md` mezcla el método (flujo, Definición de terminado, revisión) con preferencias personales (idioma, quién mergea, marcas), así que otro desarrollador no puede adoptar la metodología sin heredar lo personal. La usan otros desarrolladores que quieren un flujo de trabajo con agentes de código, no una app con pantallas.

## What Changes

Decisiones de Diego (2026-11-01): público = otros desarrolladores; documentación pública en inglés como fuente, sin doble versión; repositorio abierto con licencia MIT; método completo, con lo que depende de una persona (quién decide el merge, qué hallazgos se delegan) como valores configurables y los de Diego por defecto; `products/saas.md` y lo específico de Chile quedan fuera del paquete público. Alcance del inglés (decidido al proponer): la entrada, es decir `METODO.md`, el README, `docs/metodologia.md` y los mensajes del CLI y de `doctor`; los estándares y las skills siguen en español y se traducen en un RQ aparte, que el README avisa.

- `global/METODO.md` (nuevo, en inglés): el método sin datos personales, con sus valores configurables.
- `global/CLAUDE.md` queda solo con lo personal (idioma, marcas, seguridad propia, decisiones de Diego como valores del método).
- El campo `reglas` de un perfil admite una lista de archivos; el archivo de reglas instalado es su concatenación. `base` instala `METODO.md`; `personal` instala `METODO.md` y `CLAUDE.md`.
- README de entrada en inglés con un change recorrido de punta a punta.
- Comando `ia_dev doctor`, de solo lectura: dice si lo instalado coincide con el manifiesto y con el paquete (falta, editado, desactualizado).
- Revisión de datos personales y del historial de git antes de abrir.
- Licencia MIT (`LICENSE` y `package.json`).
- **BREAKING** para la instalación personal: el archivo de reglas instalado se arma desde dos fuentes; su contenido final se mantiene igual (lo comprueba un test).
- Fuera de alcance: memoria persistente, personas, MCP, benchmarks sin datos propios, traducir estándares y skills, y la publicación (hacer público el repositorio): es la última tarea y pide una aprobación aparte de Diego.

## Capabilities

### New Capabilities
- `shareable-method`: el método publicado como reglas sin datos personales, con valores configurables, y la revisión que lo comprueba antes de abrir el repositorio.
- `installation-doctor`: el comando `ia_dev doctor`, de solo lectura.

### Modified Capabilities
- `setup-profiles`: `reglas` admite una lista de archivos y el perfil `base` instala el método.

## Impact

- Necesidades que toca: entrega (licencia, publicación, versión; `~/.claude/standards/delivery.md`), seguridad (revisión de datos personales y del historial antes de abrir; `security.md`) e integraciones (reglas para agentes que leen texto de terceros; `integrations.md`). No toca API, datos, identidad, observabilidad ni interfaz con pantallas.
- Código: `src/domain/types.ts`, `src/domain/desired.ts`, `src/infrastructure/package.ts`, `src/cli.ts`, un módulo nuevo `src/doctor.ts`; tests en `src/content.test.ts` y nuevos.
- Contenido: `global/`, `perfiles/base.json`, `perfiles/personal.json`, `README.md`, `docs/metodologia.md`, `LICENSE`.
