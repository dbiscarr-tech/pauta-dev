# Tasks

## 1. Hook

- [x] 1.1 Agregar `docs/` al push de rama de trabajo. Verificación: casos en `src/claude-permissions.test.ts` (pasa `docs/x`; siguen preguntando `docs/x:main` y `main`). Evidencia: `npm run check`, 376 pruebas, 0 fallos (2026-12-27).
- [x] 1.2 Agregar la excepción del flujo rutinario de `gh` (decisiones 1 a 4). Verificación: tests de cada forma permitida y de cada evasión (`--repo`, `-R`, URL, otro dueño, `cd`, otra carpeta, sin `CLAUDE_PROJECT_DIR`, encadenado, sustitución, redirección, heredoc, opción corta o desconocida, `merge`, `delete`, `api`); las negaciones no cambian. Evidencia: `npm run check`, 376 pruebas, 0 fallos (2026-12-27).

## 2. Documentos

- [x] 2.1 Actualizar `README.md` («Agent permissions») con la excepción y sus límites. Verificación: `npm run check`. Evidencia: `npm run check`, 376 pruebas, 0 fallos; `openspec validate --all --strict` 28/28.
- [x] 2.2 Actualizar `standards/method-session.md` (formas literales que no preguntan, sin `--repo`; el cuerpo se sigue mostrando antes). Verificación: `npm run check`. Evidencia: `npm run check`, 376 pruebas, 0 fallos; `openspec validate --all --strict` 28/28.
- [x] 2.3 Anotar la excepción y el riesgo aceptado en la entrada «Agentes de código» de `standards/security.md`. Verificación: la revisión de seguridad comprueba lo que pide esa entrada. Evidencia: `npm run check`, 376 pruebas, 0 fallos; `openspec validate --all --strict` 28/28.

## 3. Cierre

- [x] 3.1 Tests de la lógica central y del comportamiento clave en verde. Evidencia: 376 pruebas, 0 fallos (2026-12-27).
- [x] 3.2 `npm run check` en verde. Evidencia: 376 pruebas, 0 fallos (2026-12-27).
- [x] 3.3 `/revisar-cambio`: código y seguridad, con `review.md`. Evidencia: cuatro secciones, sin filas pendientes.
- [x] 3.4 Probar el hook instalado en una carpeta de configuración de prueba (con `HOME` y `CLAUDE_CONFIG_DIR` de prueba), pasándole los comandos sin ejecutarlos. Evidencia: `setup` con `HOME` y `CLAUDE_CONFIG_DIR` de prueba; hook instalado igual a la fuente y decisiones esperadas. Sin probar: que una sesión real entregue `CLAUDE_PROJECT_DIR` igual al `cwd`.
- [x] 3.5 `openspec validate --strict` y archivar el change en el mismo PR. Evidencia: `openspec validate --all --strict` antes y después de archivar.
- [x] 3.6 RQ-072 ✅ en `docs/REQUIREMENTS.md`. Evidencia: la fila de RQ-072 en ✅.
- [x] 3.7 PR con `Closes #125` y CI en verde. Evidencia: PR #126, `check` en verde.
