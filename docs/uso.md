# Cómo usar pauta-dev

## 1. Instalar en un equipo

Requisitos: Node.js ≥ 24 y los agentes que uses. No hay que configurar nada más: el paquete `pauta-dev` es público en npm.

Instalar o actualizar (el comando instalado es `pauta-dev`; `ia_dev`, su nombre anterior, sigue funcionando como alias):

```bash
npx pauta-dev@latest setup
```

El instalador pregunta por los agentes (ninguno queda elegido solo) y el perfil, muestra el plan y espera tu aprobación. Después, reinicia los agentes.

### Opciones

| Opción | Efecto |
| --- | --- |
| `--agente <id>` | Agente destino; repetible. `claude-code`, `opencode`, `codex`, `gemini-cli`, `cursor`, `copilot`, `windsurf`. |
| `--perfil <nombre>` | `personal` (por defecto) o `base`. |
| `--dry-run` | Solo muestra el plan. |
| `--yes` | Aplica sin preguntar; exige `--agente`. |
| `--version`, `--help` | Versión y ayuda. |

`pauta-dev doctor` (sin opciones) es de solo lectura: compara lo instalado con el manifiesto y con el paquete, lista cada archivo que falta, que editaste o que quedó desactualizado, y también los archivos que el paquete agregaría («new») o ya no instala («removed»); sale con 1 si hay algo que ver.

Ejemplos:

```bash
pauta-dev setup --agente claude-code --agente codex --dry-run
pauta-dev setup --agente claude-code --perfil base --yes
CODEX_HOME=~/.codex-cliente pauta-dev setup --agente codex
```

### Perfiles

| Perfil | Instala |
| --- | --- |
| `personal` | Reglas globales, estándares, productos, las 8 skills, `/document-feature`, permisos y las definiciones de subagentes (solo Claude Code, en `agents/`). |
| `base` | El método (`METODO.md`), los estándares y 6 skills genéricas (`analizar-ux`, `disenar-interfaz`, `documentar-entrega`, `evaluar-estandares`, `recorrido-arquitectura`, `revisar-cambio`); sin preferencias personales ni modelo de venta. También instala las definiciones de subagentes (solo Claude Code). |

El modelo de venta (`products/`) no viaja en el paquete de npm: con `npx pauta-dev`, el perfil `personal` instala todo lo demás y avisa que faltan los productos. Para instalarlos hay que correr `setup` desde un clon.

### Qué pasa con lo que ya tenías

- Antes de reemplazar o quitar un archivo que ya existe, se copia a `~/.ia_dev/respaldos/<AAAAMMDD-HHMMSS>/`, en su ruta relativa a tu carpeta personal.
- `~/.ia_dev/manifiesto.json` registra lo instalado. Al actualizar, se reemplaza lo que no tocaste y también lo que editaste, siempre con respaldo.

## 2. Editar el contenido (desde el clon)

Se edita siempre en este repositorio, nunca en `~/.claude`.

```bash
git clone git@github.com:dbiscarr-tech/pauta-dev.git ~/Proyectos/pauta-dev
cd ~/Proyectos/pauta-dev
git switch -c feat/RQ-xxx-nombre-corto
# … editar global/, standards/, skills/, etc. …
npm ci && npm run check
npm run build && node dist/cli.js setup      # instalar tu versión local
```

Qué tocar según lo que quieras cambiar:

| Quiero… | Edito… |
| --- | --- |
| Una preferencia personal para todos los proyectos | `global/CLAUDE.md` (o el estándar que corresponda) |
| Una regla del método, para todos | `global/METODO.md` (en inglés), o su anexo `standards/method-*.md` |
| Un estándar nuevo | `standards/<área>.md` con el formato de `standards/README.md`, vía issue con etiqueta `estandar` |
| Una skill | `skills/<nombre>/SKILL.md` + `perfiles/*.json` + tabla del `README.md` |
| Un comando | `commands/<nombre>.md` + `perfiles/*.json` |
| Soportar otro agente | `agentes/<id>/agente.json` y su `id` en `src/content.test.ts` (pasos en el `README.md`) |

## 3. Publicar una versión

1. Sube `version` en `package.json`.
2. Mergea a `main` por PR (CI en verde).
3. Crea el tag `v<versión>`: `release.yml` publica en npm con procedencia, genera el SBOM y crea el GitHub Release.

## 4. Usar las skills en un proyecto

```text
/nuevo-proyecto mi-idea "Qué es y para quién"     # crea el proyecto
/opsx:propose                                      # propone un change
/evaluar-estandares "firmar webhooks salientes"    # busca/recomienda estándar
/disenar-interfaz recorrer                         # recorre la app completa y la mide
/analizar-ux "rq-012-reservas"                     # borrador de «Experiencia de uso»
/opsx:apply                                        # implementa tarea por tarea
/revisar-cambio                                    # revisión y review.md
/recorrido-arquitectura "Completar una iniciativa" # analiza un caso de uso
/auditar-normas                                    # comprueba lo declarado, el seguimiento y la coherencia
/documentar-entrega                                # documentación de traspaso
```

El paso a paso para un proyecto nuevo está en [`GUIA.md`](../GUIA.md); el método, en [`metodologia.md`](metodologia.md).

## 5. Comandos de desarrollo

| Comando | Qué hace |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Tests con `node --test` |
| `npm run build` | Compila a `dist/` |
| `npm run check` | Los cuatro anteriores (el gate de calidad) |

## Problemas frecuentes

- **`npx` falla al ejecutar el instalador:** el paquete exige Node.js ≥ 24; revisa `node --version`.
- **El agente no ve el cambio:** las copias no se actualizan solas; vuelve a correr `setup` y abre una sesión nueva.
- **Una skill aparece dos veces:** varios agentes leen `~/.claude/skills` o `~/.agents/skills`. Es la misma skill y no causa problemas.
- **Cursor o Windsurf:** reciben un puntero corto a las reglas; en Cursor se pega a mano y en Windsurf lo escribe el instalador (su archivo admite hasta 6.000 caracteres); las reglas completas quedan en su carpeta `ia_dev/`.
- **`npm run check` falla al agregar una skill:** falta en `perfiles/personal.json` o en la tabla del `README.md`.
- **El CI falla en «Secrets in the git history»:** un secreto quedó en el historial. Revócalo en su proveedor: borrarlo del archivo no basta. Un falso positivo se exceptúa con su huella en `.betterleaksignore`, solo con la aprobación del dueño (`standards/security.md`).
- **El agente avanza sin preguntar el trámite:** es lo esperado. Abrir el PR (con `check` en verde y sin hallazgos que esperen al dueño), subir la rama de trabajo, lanzar la revisión y borrar las ramas del requerimiento ya fusionadas se hacen sin preguntar; la revisión de seguridad sin contexto limpio sigue pidiendo tu aprobación; el merge, la aprobación de la propuesta y los hallazgos que esperan al dueño siguen siendo tuyos (`global/METODO.md`, «Do not ask for the rest»).
