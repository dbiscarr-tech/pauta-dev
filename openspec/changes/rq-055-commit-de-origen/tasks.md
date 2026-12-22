# Tasks

## 1. Instalador

- [ ] 1.1 Tests en rojo: el manifiesto registra `origen` (commit de 12 caracteres y ruta) cuando el paquete está en un clon de git, no registra nada sin `.git` ni falla, y un manifiesto anterior sin esos campos se lee y se completa al volver a escribir
- [ ] 1.2 `ManifestSection.origen`, lectura del commit en `src/infrastructure/package.ts` y registro en `setup`; los tests de 1.1 en verde y los archivos instalados idénticos (mismos hashes)

## 2. Doctor y aviso al iniciar sesión

- [ ] 2.1 Tests en rojo de `doctor`: informa el origen y la deriva («N commits adelante»), «no comparable» si el commit no está en el clon, nada sin commit registrado, y código de salida 1 por deriva
- [ ] 2.2 `doctor` (infraestructura que cuenta con `git rev-list`, dominio y texto) con los tests de 2.1 en verde; confirmar en la documentación de hooks de Claude Code que `systemMessage` de `SessionStart` se muestra al dueño sin entrar al contexto del modelo, y anotar la fuente
- [ ] 2.3 Tests en rojo de `drift.mjs` (con un clon y un manifiesto de prueba): avisa con deriva; calla sin manifiesto, sin commit, sin clon, sin deriva, con una ruta inexistente y con un commit que no es hexadecimal
- [ ] 2.4 `drift.mjs` y la entrada `SessionStart` de `hooks.json`; los tests de 2.3 en verde y que el catálogo del plugin lo instale (`content.test.ts`)

## 3. Cierre

- [ ] 3.1 Tests de la lógica central y del comportamiento clave
- [ ] 3.2 `npm run check` en verde
- [ ] 3.3 `/revisar-cambio` (código y seguridad, porque agrega un hook de agentes) en contexto limpio
- [ ] 3.4 `ia_dev setup` y `doctor` en un home desechable con `env -i`, y el hook de inicio probado con un clon más adelante que lo instalado y con uno al día
- [ ] 3.5 `openspec validate --strict` y archivar el change
- [ ] 3.6 RQ-055 en ✅ en `docs/REQUIREMENTS.md`
- [ ] 3.7 PR con `Closes #86` y CI en verde
