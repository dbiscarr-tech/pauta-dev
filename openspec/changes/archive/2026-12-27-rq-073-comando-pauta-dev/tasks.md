## 1. Comando

- [x] 1.1 Agregar `pauta-dev` a `bin` en `package.json` y `package-lock.json`; `src/package.test.ts` exige las dos entradas al mismo archivo — `node --test src/package.test.ts` 6/6
- [x] 1.2 Usar `pauta-dev` en la ayuda y mensajes de `src/cli.ts`, `src/doctor-text.ts` y `drift.mjs`; tests de CLI y de deriva actualizados y en verde — `node --test src/cli.test.ts src/claude-drift.test.ts` 67/67

## 2. Contenido y documentación

- [x] 2.1 Cambiar `ia_dev setup`/`ia_dev doctor` en `global/`, `standards/`, `agentes/` y `skills/` (comentarios), README (con la nota del alias), `docs/uso.md`, `SECURITY.md`, `AGENTS.md` y el `## Purpose` de `installation-doctor`; un test de contenido falla si lo instalable o esos documentos vuelven a nombrar `ia_dev setup` o `ia_dev doctor` — test «shipped content and user documentation name the command pauta-dev»; `npm run check` 389/389. `METODO.md` superaba 16 KiB por 5 bytes: se acortó «each code agent» a «each agent» en su línea 3
- [x] 2.2 «Versiones y commits» y «Publicación de paquetes»: comprobar en el paquete de `npm pack`, instalado en una carpeta temporal con `HOME` y `CLAUDE_CONFIG_DIR` propios, que `pauta-dev --version` e `ia_dev --version` responden igual y que `release.yml` no cambia — tarball instalado con `--prefix` temporal: `bin/` tiene `ia_dev` y `pauta-dev`, los dos responden 0.8.1; `git diff main -- .github` vacío

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave (tareas 1.1, 1.2 y 2.1) — `package.test.ts`, `cli.test.ts`, `claude-drift.test.ts`, `content.test.ts`
- [x] 3.2 `npm run check` en verde — 389/389
- [x] 3.3 `/revisar-cambio` y decisión sobre los hallazgos en `review.md` — código: 2 hallazgos bajos corregidos (delegados); seguridad: sin hallazgos
- [x] 3.4 Probado donde corresponde: `pauta-dev setup --dry-run` y `doctor` en un `HOME` desechable, con `CLAUDE_CONFIG_DIR` propio — con el tarball instalado en carpeta temporal: `setup --dry-run` y `setup --perfil base`, luego `pauta-dev doctor` «Everything is up to date» (código 0); `ia_dev doctor` responde igual
- [x] 3.5 `openspec validate --strict` y change archivado — `openspec validate --all --strict` sin fallos
- [x] 3.6 RQ-073 ✅ en `docs/REQUIREMENTS.md`
- [x] 3.7 PR con `Closes #127` y CI en verde — PR #132, `check` en verde
