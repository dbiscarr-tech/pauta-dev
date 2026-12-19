## 1. Política de permisos

- [ ] 1.1 Verificar en la documentación vigente de opencode, Codex y Gemini CLI cómo exceptuar las lecturas de `gh`
- [ ] 1.2 Claude Code: quitar `git commit` y agregar la lista de lecturas en `guard.mjs`, con tests (también encadenadas, con `--show-token` y comando desconocido)
- [ ] 1.3 opencode, Codex y Gemini CLI: la misma política, con sus tests
- [ ] 1.4 `README.md`, `GUIA.md` y las notas de los agentes dicen la política nueva

## 2. Método

- [ ] 2.1 Agregar en `global/METODO.md` cuándo seguir sin preguntar, con su test de ancla
- [ ] 2.2 Seguridad («Verificación» de la entrada del catálogo): las acciones hacia afuera siguen pidiendo confirmación

## 3. Definición de terminado

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio`: código y seguridad
- [ ] 3.4 Probar `ia_dev setup` y `doctor` en una carpeta desechable (sin `CLAUDE_CONFIG_DIR`)
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-034 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #32` y CI en verde
