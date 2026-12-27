# Módulos

El repositorio tiene dos partes: el **contenido** (lo que se instala) y el **instalador** (`pauta-dev setup`, que lo instala).

## Contenido

| Carpeta | Qué contiene |
| --- | --- |
| `global/METODO.md` | El método de trabajo, en inglés y sin datos personales: principios, flujo, Definición de terminado, seguridad, índice «Antes de X, lee Y» y los valores configurables («Defaults you can change»). Lo instalan los perfiles `base` y `personal`. |
| `global/CLAUDE.md` | Las preferencias personales de Diego (idioma, marcas, sus valores para el método). Solo el perfil `personal`, a continuación de `METODO.md`: las reglas instaladas son la concatenación de la lista `reglas` del perfil. |
| `standards/` | Catálogo de estándares, uno por área (ver abajo). |
| `products/saas.md` | (No viaja en el paquete de npm; solo desde un clon.) Modelo de las apps que se venden como servicio: base por compañía, alta, versiones, `health`, encabezados de seguridad, migraciones. |
| `skills/` | Skills en formato Agent Skills (`SKILL.md`). |
| `commands/` | Comandos personales (`/document-feature`). |
| `agentes/<id>/agente.json` | Adaptador de cada agente: dónde lee reglas, skills y comandos, variable de su directorio, fuentes oficiales y fecha de verificación. |
| `agentes/claude-code/subagentes/` | Definiciones `pauta-revisor` (sin edición de archivos) y `pauta-implementador`: herramientas, modelo y esfuerzo. Con ambos perfiles. |
| `agentes/claude-code/permisos/` | Plugin de Claude Code con un hook que pide confirmación o niega según la misma política. |
| `agentes/opencode/opencode.jsonc`, `agentes/codex/ia_dev.rules`, `agentes/gemini-cli/ia_dev.toml` | Política de permisos de opencode, Codex y Gemini CLI (confirmar `git push`, `gh` y `kill`, salvo las lecturas con `gh` en opencode; negar `git push --force` y `rm -rf`), cada una en su archivo. |
| `perfiles/` | Perfiles de contenido: `personal` (todo) y `base` (el método, los estándares y las skills genéricas). |

### Catálogo de estándares (`standards/`)

| Archivo | Cubre |
| --- | --- |
| `architecture.md` | Stack, capas, módulos, dominio, derivados, visibilidad, caché |
| `api.md` | Contrato, errores y semántica de una API HTTP |
| `data.md` | Fechas, montos, identificadores, RUT, país, idioma, teléfono |
| `identity.md` | Contraseñas, inicio de sesión externo, MFA, usuarios |
| `security.md` | Verificación, dependencias vulnerables, contacto, agentes de código |
| `observability.md` | Logs, trazas, métricas y errores |
| `integrations.md` | Integraciones, webhooks, correo, tareas en segundo plano, reglas y skills para agentes |
| `ui.md` | Tokens, componentes, móvil, accesibilidad, formularios |
| `infrastructure.md` | Imágenes de contenedor: construcción, release, base, verificación, ejecución |
| `delivery.md` | Dependencias, versionado, publicación, decisiones |
| `shared-kit.md` | Módulos compartidos entre apps (el kit compartido) |
| `method-*.md` | Anexos del método (tipos de change, modo orquestador); no son entradas del catálogo |

Cada entrada sigue el formato de `standards/README.md`: estándar, estado (adoptado / en evaluación / descartado, con fecha), cuándo se exige, alternativas descartadas, implementación y verificación.

### Skills

| Skill | Para qué |
| --- | --- |
| `/nuevo-proyecto` | Crea un proyecto en `~/Proyectos` con git, OpenSpec en español, `AGENTS.md` y `CLAUDE.md`, README y descubrimiento (incluye `plantillas/`). |
| `/evaluar-estandares` | Busca el estándar de una necesidad y, si no existe, investiga y recomienda opciones. No escribe el catálogo. |
| `/recorrido-arquitectura` | Analiza un caso de uso de punta a punta y lo contrasta con las reglas de arquitectura. No modifica código. |
| `/analizar-ux` | Analiza la experiencia de uso y la carga cognitiva de un change con pantallas y entrega el borrador de la sección «Experiencia de uso». No modifica nada. |
| `/disenar-interfaz` | Diseña la interfaz de una app nueva o recorre una que existe con un agente sin contexto y la mide. Propone; no corrige la app. |
| `/revisar-cambio` | Revisa el diff de un change (código y, si corresponde, seguridad) y escribe `review.md`. |
| `/auditar-normas` | Comprueba que lo declarado se hizo, que issues y tablero cuadran y que el agente es coherente entre proyectos (usa `sesiones.py`). |
| `/documentar-entrega` | Escribe en `docs/entrega/` la documentación de traspaso de un proyecto. |
| `/document-feature` (comando) | Genera documentación técnica y guía de usuario con capturas reales. |

Una skill nueva se crea en `skills/<nombre>/SKILL.md`, se agrega a `perfiles/personal.json` (y a `base.json` si es genérica) y a la tabla del `README.md`. `src/content.test.ts` lo verifica.

## Instalador (`src/`)

Node.js 24 y TypeScript. Sigue una separación de capas comprobada por `src/architecture.test.ts`.

| Archivo | Responsabilidad |
| --- | --- |
| `cli.ts` | Punto de entrada `pauta-dev` (alias `ia_dev`): argumentos, preguntas y salida. |
| `setup.ts` | Caso de uso: lee paquete y destinos, planifica y aplica. |
| `plan-text.ts` | Cómo se redacta el plan y el resultado en la terminal (funciones puras). |
| `doctor.ts`, `doctor-text.ts` | Caso de uso del comando `pauta-dev doctor` (solo lectura) y cómo se redacta su diagnóstico. |
| `domain/doctor.ts` | Clasifica cada archivo del manifiesto: al día, falta, editado o desactualizado. |
| `domain/` | Reglas **puras** (no leen disco, no preguntan, no conocen la CLI). |
| `domain/agent-dir.ts` | Resuelve el directorio de cada agente (variable de entorno o valor por defecto). |
| `domain/desired.ts` | Calcula los archivos que deben quedar instalados según agente y perfil. |
| `domain/plan.ts` | Compara lo deseado con lo existente: crear, reemplazar, respaldar o quitar. |
| `domain/rewrite.ts` | Reescribe las rutas `~/.claude/…` de estándares y productos según el agente. |
| `domain/types.ts` | Formas de `agente.json` y de los perfiles. |
| `domain/installations.ts` | Las secciones del manifiesto: una por agente y carpeta de configuración. |
| `domain/metrics.ts` | Cálculo de las medidas de la metodología. |
| `medir.ts`, `metrics-text.ts` | `npm run medir` (solo desde el clon, solo lectura) y cómo se redacta su tabla. |
| `infrastructure/github.ts`, `infrastructure/reviews.ts` | Leen los PR e issues con `gh` y los `review.md` de `origin/main` (sin `origin/main`, los del disco, con un aviso). |
| `infrastructure/filesystem.ts` | Lee el disco, escribe, respalda y mantiene el manifiesto. |
| `infrastructure/package.ts` | Lee el contenido del paquete instalado. |

Los tests (`*.test.ts`, con `node --test`) viven junto al código; `content.test.ts` valida que perfiles, adaptadores y skills del paquete sean coherentes antes de publicar.

### Cómo instala

1. Se eligen agentes y perfil.
2. `domain` calcula el plan comparando el contenido con el estado del destino.
3. Se muestra el plan (cada archivo, qué pasa y por qué) y se pide aprobación.
4. Se aplica: antes de reemplazar o quitar un archivo existente, se **respalda** en `~/.ia_dev/respaldos/<AAAAMMDD-HHMMSS>/`.
5. `~/.ia_dev/manifiesto.json` registra lo instalado para actualizar o retirar después sin pisar ediciones.

Agentes con límites propios (Cursor, Windsurf) reciben un *puntero* corto a las reglas completas, que se guardan en una carpeta `ia_dev/` del agente.

## Otras carpetas

| Carpeta | Contenido |
| --- | --- |
| `openspec/` | Config, specs vivas (una por capacidad, en `openspec/specs/`) y changes de este repositorio. No se publica en el paquete. |
| `.claude/`, `.agents/` | Skills y comandos de OpenSpec para este repositorio. No se publican. |
| `docs/` | Descubrimiento, requerimientos, decisiones, informes de pilotos y evaluaciones, y esta documentación. |
| `.github/` | CI, release, Dependabot y plantilla de PR. El CI corre `npm run check`, `openspec validate --all --strict`, `npm audit` de producción, el escaneo de secretos del historial (Betterleaks, un control parcial: `standards/security.md`) y los avisos de deprecación. |
