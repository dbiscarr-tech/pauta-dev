## 1. Contraste

- [x] 1.1 Contrastar los `Dockerfile` existentes con el borrador; construir los que se pueda y medir tamaño, tiempo, contenido sobrante, cierre con `docker stop` y vulnerabilidades. Detalle en el laboratorio privado; en `docs/evaluacion-contenedores.md`, método, resultado y límites sin nombrar proyectos
  - Evidencia: `docs/evaluacion-contenedores.md` y `contenedores/RESULTADOS.md` del laboratorio privado; lo hizo la sesión (Sonnet)
- [ ] 1.2 Llevar a Diego lo que el contraste cambie del borrador

## 2. Catálogo

- [ ] 2.1 Test de anclas en `src/content.test.ts` (entradas e índice)
- [ ] 2.2 Escribir `standards/infrastructure.md` con las entradas aprobadas
- [ ] 2.3 Índice de `global/METODO.md` y tablas de `standards/README.md` y `docs/modulos.md`
- [ ] 2.4 Punteros desde `standards/architecture.md`, la plantilla `CLAUDE.md` de `nuevo-proyecto` y las áreas de `evaluar-estandares`

## 3. Verificación de los estándares

- [ ] 3.1 Construcción, imagen de release, imagen base, verificación y ejecución: cada entrada tiene cuándo se exige y cómo se comprueba, probado con al menos un `Dockerfile` real

## 4. Cierre

- [ ] 4.1 Tests de la lógica central y del comportamiento clave
- [ ] 4.2 `npm run check` en verde
- [ ] 4.3 `/revisar-cambio` (código y seguridad) por un agente o modelo distinto
- [ ] 4.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
- [ ] 4.5 `openspec validate --strict` y archivar el change
- [ ] 4.6 RQ-026 en ✅
- [ ] 4.7 PR con `Closes #15` y CI en verde
