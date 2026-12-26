# Tasks

## 1. Perfil propuesto

- [ ] 1.1 Regla de dominio del perfil registrado en las carpetas elegidas y su uso en `cli.ts`; tests de los escenarios de «Perfil ya instalado» y «Perfil por defecto» en verde.

## 2. Quitar el hook

- [ ] 2.1 Regla de dominio de permisos que el plan quita, aviso en `plan-text.ts` y confirmación en `cli.ts`; tests de los escenarios de «Quitar los permisos se confirma aparte» en verde.
- [ ] 2.2 Aviso de `doctor`; tests de «Instalación sin permisos a la vista» en verde.
- [ ] 2.3 `README.md` y el límite en `standards/security.md` («Controles de seguridad parciales»); `npm run check` en verde.

## 3. Definición de terminado

- [ ] 3.1 Tests de la lógica central y del comportamiento clave (los de 1 y 2).
- [ ] 3.2 `npm run check` en verde.
- [ ] 3.3 `/revisar-cambio` (código y seguridad) sin hallazgos sin decisión.
- [ ] 3.4 Probado con el `dist` en un `HOME` y `CLAUDE_CONFIG_DIR` de prueba: repetir el paso de `personal` a `base` y ver aviso, confirmación y `doctor`.
- [ ] 3.5 `openspec validate --all --strict` y change archivado en el mismo PR.
- [ ] 3.6 RQ-067 ✅ en `docs/REQUIREMENTS.md`.
- [ ] 3.7 PR con `Closes #117` y CI en verde.
