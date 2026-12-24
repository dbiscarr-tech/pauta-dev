## 1. Reglas

- [x] 1.1 Tests en `src/content.test.ts` de la condición nueva de ambos anexos, la regla de cuerpos largos en `METODO.md` y los avisos en `/revisar-cambio`; fallan antes del cambio · evidencia: los 2 tests nuevos fallaron antes del cambio (`node --test src/content.test.ts`: 2 fallos)
- [x] 1.2 Cambiar «Assignments», «One action per command» y «Before X, read Y» en `global/METODO.md` y agregar la regla de avisos en `skills/revisar-cambio/SKILL.md`; los tests pasan y `METODO.md` queda bajo 16 KiB · evidencia: `npm run check`: 362 pasan; `METODO.md` 15.798 bytes; la skill 14.313 de 14.336, compactando una frase repetida en su introducción
- [x] 1.3 Revisar que `standards/security.md`, `standards/integrations.md` y el `README.md` no contradigan la condición nueva (búsqueda de los dos anexos) · evidencia: búsqueda de los dos anexos en `standards/` y `README.md`: `security.md` y `delivery.md` siguen siendo ciertos; sin cambios
- [x] 1.4 Verificar los estándares del design con la «Verificación» de su entrada en `standards/integrations.md` y «Un comando por acción» de `standards/security.md` · evidencia: el test de formato de cada `SKILL.md` pasa en `check`; la regla «Un comando por acción» no cambió

## 2. Definición de terminado

- [x] 2.1 Tests de la conducta clave (1.1) · evidencia: `src/content.test.ts`, «RQ-065»
- [x] 2.2 `npm run check` en verde · evidencia: 362 pasan, 0 fallan
- [x] 2.3 `/revisar-cambio`: código y seguridad · evidencia: `review.md`: código y seguridad, sin filas pendientes
- [x] 2.4 Probar con `npm run build` y `setup` en una carpeta temporal (con `CLAUDE_CONFIG_DIR`) que se instalan los textos nuevos · evidencia: `setup --agente claude-code` en un `HOME` desechable sin `CLAUDE_CONFIG_DIR`; `doctor` al día y los tres textos presentes
- [x] 2.5 `openspec validate --strict` y archivar el change · evidencia: `openspec validate --all --strict`: 28 pasan; archivado en este commit
- [x] 2.6 RQ-065 ✅ en `docs/REQUIREMENTS.md` · evidencia: fila en ✅
- [x] 2.7 PR con `Closes #109` y CI en verde; el merge es de Diego · evidencia: PR #114 con el CI en verde
