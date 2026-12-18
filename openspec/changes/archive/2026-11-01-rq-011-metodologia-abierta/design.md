## Context

`perfiles/*.json` declara `reglas` como una ruta o `null` (`src/domain/types.ts`); `src/domain/desired.ts` (líneas ~90-97) lee ese archivo y lo copia como las reglas de cada agente (`archivo` o `puntero`). `base` hoy instala `reglas: null`, y `global/CLAUDE.md` (76 líneas) mezcla método y preferencias. El instalador solo tiene el comando `setup`; el manifiesto (`~/.ia_dev/manifiesto.json`) y la comparación con el disco ya existen en `src/infrastructure/filesystem.ts` y `src/domain/plan.ts`.

## Goals / Non-Goals

**Goals:**
- Que otro desarrollador instale el método sin heredar lo personal.
- Que Diego siga instalando lo mismo que hoy, con las reglas partidas en dos fuentes.
- Poder diagnosticar una instalación sin escribir nada.
- Dejar el repositorio listo para abrirse, con la publicación como paso aparte.

**Non-Goals:** traducir estándares y skills (RQ aparte; el README lo avisa); memoria persistente, personas, MCP y benchmarks sin datos propios; configurar el valor por un archivo de configuración o una opción de CLI (hoy se edita el texto de las reglas instaladas).

## Decisions

1. **`reglas` pasa a ser lista de archivos** (`string[] | null`), y las reglas instaladas son su concatenación con una línea en blanco. Es el cambio más chico que permite que `base` instale solo `METODO.md` y `personal` instale `METODO.md` + `CLAUDE.md`. Se descartó un mecanismo de plantillas o `@imports`: el test de `content.test.ts` ya prohíbe sintaxis propia de un agente (anclas de `@imports`), y la concatenación funciona igual en los siete.
2. **Valores configurables como una sección de texto**, no como opciones del CLI (YAGNI): `METODO.md` tiene «Defaults you can change» con quién decide el merge, qué hallazgos se delegan y el idioma; `CLAUDE.md` de Diego los fija. Quien instala `base` edita esa sección en sus reglas.
3. **El idioma de la entrada es inglés** (`METODO.md`, README, `docs/metodologia.md`, mensajes del CLI y de `doctor`). Estándares y skills quedan en español. Los mensajes actuales del CLI, que están en español, se traducen en la tarea correspondiente y sus tests se actualizan.
4. **`doctor` reutiliza el manifiesto y `inspectAll`**: es una función nueva en `src/doctor.ts` que arma el diagnóstico con las reglas puras del dominio (sin leer disco) y el `cli.ts` solo la invoca. Compara contra el hash del manifiesto (editado) y contra lo que `prepareSetup` desearía (desactualizado).
5. **Licencia MIT** en `LICENSE` y `package.json`; `files` ya excluye `openspec/` y `.claude/`. `products/` sigue fuera del perfil `base`; hasta decidir si sale del paquete, `package.json` lo mantiene porque `personal` lo instala.
6. **Revisión de datos personales** como tarea propia: búsqueda en el árbol y en el historial (`git log -p`, correo, nombre, rutas, tokens), con resultado en `review.md`. La publicación (repositorio público y paquete) es la última tarea, con aprobación aparte.

## Arquitectura

Módulo dueño: el instalador (`src/`). La lógica de `reglas` como lista va en `src/domain/desired.ts` (regla pura, sin disco); la lectura de archivos sigue en `src/infrastructure/`; `doctor` sigue la separación existente: dominio puro, infraestructura que lee y `cli.ts` que solo coordina (lo comprueba `src/architecture.test.ts`). No hay datos derivados nuevos ni consultas con visibilidad.

## Estándares

- Entrega (`standards/delivery.md`, «Versiones y commits», «Publicación de paquetes»): la versión sube a `0.3.0` en la tarea de cierre y la publicación pide aprobación aparte.
- Seguridad (`standards/security.md`, «Verificación de seguridad» y «Agentes de código: privilegios y entradas no confiables»): la revisión del change incluye la de seguridad (toca reglas de agentes y abre el repositorio), `doctor` no escribe, y `METODO.md` conserva las reglas de mínimo privilegio y de texto externo como dato.
- Integraciones (`standards/integrations.md`, «Reglas y skills para agentes de código»): `METODO.md` sigue el formato de reglas sin sintaxis propia de un agente.
- Contacto de seguridad (`security.md`, «Contacto de seguridad»): antes de abrir, el repositorio lleva un `SECURITY.md` con cómo reportar. Si la entrada pide algo más, se anota en la tarea.

## Risks / Trade-offs

- Partir `global/CLAUDE.md` puede perder una regla: un test compara el contenido instalado de `personal` con el actual (anclas ya existentes y comparación de líneas).
- Un dato personal en el historial no se arregla editando archivos. Decidido (2026-11-01, D1): se publica un repositorio nuevo con el historial limpio, sin reescribir el actual; los issues y PR no pasan a él.
- Estándares y skills en español limitan a quien lea solo inglés; se acepta para la primera apertura y queda avisado en el README.
- `doctor` marca «desactualizado» comparando con el paquete instalado, no con la última versión publicada.
