## 1. Reglas

- [ ] 1.1 Tests en `src/content.test.ts` de la condición nueva de ambos anexos, la regla de cuerpos largos en `METODO.md` y los avisos en `/revisar-cambio`; fallan antes del cambio
- [ ] 1.2 Cambiar «Assignments», «One action per command» y «Before X, read Y» en `global/METODO.md` y agregar la regla de avisos en `skills/revisar-cambio/SKILL.md`; los tests pasan y `METODO.md` queda bajo 16 KiB
- [ ] 1.3 Revisar que `standards/security.md`, `standards/integrations.md` y el `README.md` no contradigan la condición nueva (búsqueda de los dos anexos)
- [ ] 1.4 Verificar los estándares del design con la «Verificación» de su entrada en `standards/integrations.md` y «Un comando por acción» de `standards/security.md`

## 2. Definición de terminado

- [ ] 2.1 Tests de la conducta clave (1.1)
- [ ] 2.2 `npm run check` en verde
- [ ] 2.3 `/revisar-cambio`: código y seguridad
- [ ] 2.4 Probar con `npm run build` y `setup` en una carpeta temporal (con `CLAUDE_CONFIG_DIR`) que se instalan los textos nuevos
- [ ] 2.5 `openspec validate --strict` y archivar el change
- [ ] 2.6 RQ-065 ✅ en `docs/REQUIREMENTS.md`
- [ ] 2.7 PR con `Closes #109` y CI en verde; el merge es de Diego
