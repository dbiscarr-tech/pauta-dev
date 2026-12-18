## 1. Revisión previa (solo lectura)

- [x] 1.1 Revisar datos personales y secretos en el árbol que se publicará y en los commits desde 2026-11-01 (correos, nombres, rutas locales, tokens); listar hallazgos y corregir lo delegable.
  - Evidencia (2026-12-17, `git grep` del árbol versionado en `main` + `git log --since=2026-11-01`; sesión Sonnet 5.5, no independiente). **Sin hallazgo:** secretos (solo patrones de ejemplo en `skills/auditar-normas/SKILL.md` y en `review.md` archivados), RUT, rutas `/home/…` reales (solo `/home/ana` y `/home/u` en tests), correos en el contenido vivo (`git@github.com` e `i@izs.me` son de terceros); `dist/`, `node_modules/` y `npm-ci.log` están ignorados. Los commits desde 2026-11-01 (166) llevan su correo personal; no pasan al repositorio nuevo (D1). **Hallazgos (decididos por Diego, 2026-12-17):**
    - H1 · Nuevo desde RQ-011: el nombre de la carpeta de configuración de una segunda cuenta de Claude Code aparecía en tests y specs (RQ-017) y la identificaba. **Corregido (aprobado por Diego, 2026-12-17):** se cambió por el nombre neutro `~/.claude-work` en tests, specs vivas y archivo; `npm run check` verde (246 tests).
    - H2 · Nuevo desde RQ-011: `docs/REQUIREMENTS.md` y varios changes archivados nombraban otros proyectos del dueño. **Corregido (aprobado por Diego, 2026-12-17):** nombres neutros (`app-a`, `app-b`, `app-c`, `proyecto-infra`, `proyecto-plugins`); también un nombre del mismo tipo que H1 en el `proposal.md` de RQ-021, no visto en la primera pasada.
    - H3 · Ya aceptado en D3 (2026-11-01): `products/saas.md` y `docs/00-descubrimiento.md` nombran CyberStrategy, Operaciones de Viaje, `security-strategy-tracker` y la ruta `~/Proyectos/security-strategy…`; `docs/propuesta-estandares.md` nombra CyberStrategy, Viaje y `app-kit`; `docs/dependencias.md` nombra `app-kit`. **Se deja como está (Diego, 2026-12-17).**
    - H4 · La revisión archivada de RQ-011 citaba dos correos personales. **Corregido (aprobado por Diego, 2026-12-17):** se quitaron del texto.
    - H5 · Aceptado en D4: `LICENSE` y las menciones de «Diego» como dueño.
- [x] 1.2 `npm run check` verde, `npm audit --omit=dev --audit-level=high` sin hallazgos y `npm pack --dry-run` con el contenido esperado.
  - Evidencia (2026-12-17, sesión Sonnet 5.5): `npm run check` verde (246 tests, 0 fallos); `npm audit` con 0 vulnerabilidades; `openspec validate --all --strict` 15/15; `npm pack --dry-run`: `pauta-dev@0.3.0`, 66 archivos, 97,8 kB, sin `products/`, `openspec/`, `docs/` ni tests.
- [x] 1.3 Mostrar a Diego el resultado y qué quedaría en el repositorio público; esperar su aprobación del paso 2.
  - Evidencia (2026-12-17): Diego integró el PR #129 y respondió «listo» a la pregunta de crear el repositorio público.

## 2. Repositorio público (aprobación de Diego)

- [x] 2.1 Crear `dbiscarr-tech/pauta-dev` público con un solo commit inicial del árbol aprobado. · verifies: owner in GitHub
  - Evidencia (2026-12-17): Diego revisó el repositorio público y lo aprobó (2026-12-17).
  - Evidencia (2026-12-17): repositorio creado por el agente, público, con un solo commit de `origin/main` (277 archivos) y autor `noreply` de GitHub. Falta que Diego lo revise en GitHub.
- [x] 2.2 Activar el reporte privado de vulnerabilidades y comprobar que `SECURITY.md` lo menciona.
  - Evidencia (2026-12-17): `private-vulnerability-reporting` responde `enabled: true`; `SECURITY.md` lo nombra.
- [x] 2.3 Copiar el CI (`ci.yml`) y confirmar que corre verde en el repositorio nuevo.
  - Evidencia (2026-12-17): `ci.yml` llegó con el commit inicial; la ejecución 50197864479 en `pauta-dev` terminó en verde.

## 3. Publicador de confianza (aprobación de Diego)

- [x] 3.1 Diego configura en npmjs.com el publicador de confianza para `dbiscarr-tech/pauta-dev` y `release.yml`. · verifies: owner in npm
  - Evidencia (2026-12-17): Diego configuró el publicador de confianza y habilitó `npm publish`; lo demuestra la publicación desde CI (4.1).

## 4. Primera publicación (aprobación de Diego)

- [x] 4.1 Empujar el tag `v0.3.0`; confirmar que `release.yml` termina verde y que el GitHub Release lleva el SBOM.
  - Evidencia (2026-12-17): cuarto intento de la ejecución 50199609624 en verde, `+ pauta-dev@0.3.0`; GitHub Release `v0.3.0` con `sbom.cdx.json`.
  - Intento (2026-12-17): tag `v0.3.0` subido; en la ejecución 50199609624 pasaron check, SBOM y GitHub Release, y `npm publish` falló con `E404` en el `PUT` (npm no reconoció el permiso de publicar). No se publicó `0.3.0`. Pendiente: que Diego revise el publicador de confianza y reintentar el job fallido. Segundo intento (reejecución): mismo `E404`. Tercer intento: `E403 OIDC permission denied for this action`; npm reconoce el publicador, pero no le permite `npm publish`. Pendiente: que Diego habilite esa acción.
- [x] 4.2 `npm audit signatures` y `npm view pauta-dev` confirman la versión y la procedencia.
  - Evidencia (2026-12-17): `npm view`: `latest` 0.3.0 con procedencia SLSA v1; `npm audit signatures`: 1 firma y 1 atestación verificadas.
- [x] 4.3 Probar `npx pauta-dev` en un home descartable (`setup` y `doctor`).
  - Evidencia (2026-12-17): `npx pauta-dev@0.3.0` en home descartable y sin `CLAUDE_CONFIG_DIR`: `setup` escribe 31 archivos y `doctor` dice todo al día. Un primer intento, con esa variable definida, escribió en el `~/.claude` real del dueño (11 archivos, solo rutas absolutas en vez de `~`; respaldo en `~/.ia_dev/respaldos/20261217-222440`). Restaurados con aprobación de Diego; `doctor` todo al día.

## 5. Cierre

- [x] 5.1 Decidir con Diego dónde sigue el desarrollo (issues, tablero, PR) y qué pasa con `ia_dev`; dejarlo en `docs/decisiones.md` o en el README.
  - Evidencia (2026-12-17): Diego confirmó que el desarrollo sigue en `pauta-dev`; en `docs/decisiones.md`.
- [x] 5.2 Revisión con `/revisar-cambio` (toca dependencias, publicación y datos personales: también la de seguridad) y decisión de Diego por hallazgo.
  - Evidencia (2026-12-17): `review.md` §1, subagente `claude-opus-5-5` (independiente); 5 hallazgos, todos decididos por Diego. `npm run check` verde (246 tests) tras las correcciones.
- [x] 5.3 `openspec validate --all --strict`, archivar el change, RQ-024 en ✅ y marcar la tarea 5.9 de RQ-011 como hecha; PR que cierra ia_dev#122.
  - Evidencia (2026-12-17): `openspec validate --all --strict` sin fallos, `npm run check` verde, change archivado y RQ-024 en ✅.
