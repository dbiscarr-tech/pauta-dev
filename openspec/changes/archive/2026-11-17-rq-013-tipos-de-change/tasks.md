## 1. Metodología

- [x] 1.1 Agregar a `global/METODO.md` la sección «Change types» (tabla de seis tipos, declaración del tipo, marca de verificación) y remitir a ella desde los puntos 2, 4 y 5 de la «Definición de terminado». Evidencia: `global/METODO.md`, sección «Change types»; hecho por la sesión (Sonnet), sin subagente: cambio de Markdown
- [x] 1.2 Agregar a `global/METODO.md` las reglas de `docs/verificacion.md` (lista de lo que no vale en DEV, ronda en infraestructura y configuración) y el estado ⏸. Evidencia: viñetas de «Change types» en `METODO.md`
- [x] 1.3 Test en `src/content.test.ts`: anclas de «Change types», de `docs/verificacion.md` y de ⏸ en `METODO.md` (y que siga sin datos personales). Evidencia: test «METODO.md carries the change types…»; `npm run check` en verde

## 2. Plantillas y skills

- [x] 2.1 `/nuevo-proyecto`: plantillas `CLAUDE.md` (línea `Tipo de proyecto`), `REQUIREMENTS.md` (⏸), `pull_request_template.md` y `SKILL.md` (pregunta del tipo). Evidencia: plantillas `CLAUDE.md`, `REQUIREMENTS.md`, `pull_request_template.md` y `SKILL.md` de `/nuevo-proyecto`; test «the nuevo-proyecto templates…»; sesión (Sonnet), sin subagente (Markdown)
- [x] 2.2 `/revisar-cambio`: revisar el diff con el gate del tipo del change; test con ancla en `src/content.test.ts`. Evidencia: `skills/revisar-cambio/SKILL.md` paso 1; mismo test; sesión (Sonnet), sin subagente (Markdown)
- [x] 2.3 `docs/REQUIREMENTS.md` y `README.md`: leyenda ⏸ y mención de los tipos. Evidencia: leyenda ⏸ en `docs/REQUIREMENTS.md` y `CLAUDE.md`; párrafo «Change types» en `README.md`; sesión (Sonnet), sin subagente (Markdown)

## 3. Cierre (Definición de terminado)

- [x] 3.1 Tests automáticos de la lógica central y del comportamiento clave (tareas 1.3 y 2.2). Evidencia: dos tests nuevos en `src/content.test.ts`
- [x] 3.2 `npm run check` en verde. Evidencia: 189 pass, 0 fail
- [x] 3.3 Revisión del diff con `/revisar-cambio` (tipo metodología o contenido; toca reglas y skills de agentes: también seguridad), registrada en `review.md`. Evidencia: `review.md` (2 revisiones, Opus 5.5 independiente; C2–C5 corregidos como delegados, C1 y S1 decididos por Diego el 2026-11-17 y corregidos); `check` en verde
- [x] 3.4 Probado: `ia_dev setup` y `doctor` en un HOME de prueba instalan las reglas con la sección nueva. Evidencia: HOME de prueba, `setup --agente claude-code --yes` (32 archivos) y `doctor` «Everything is up to date»; el `CLAUDE.md` instalado trae «Change types» y «Points that do not apply»
- [x] 3.5 `openspec validate --strict` y change archivado en el mismo PR (spec con su `## Purpose` real). Evidencia: `openspec validate --all --strict` en verde; change archivado en `openspec/changes/archive/2026-11-17-rq-013-tipos-de-change`; spec `change-types` con su Purpose real
- [x] 3.6 RQ-013 en ✅ en `docs/REQUIREMENTS.md`. Evidencia: RQ-013 ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #86` y CI en verde
