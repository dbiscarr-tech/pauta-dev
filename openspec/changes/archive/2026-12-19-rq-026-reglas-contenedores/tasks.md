## 1. Contraste

- [x] 1.1 Contrastar los `Dockerfile` existentes con el borrador; construir los que se pueda y medir tamaño, tiempo, contenido sobrante, cierre con `docker stop` y vulnerabilidades. Detalle en el laboratorio privado; en `docs/evaluacion-contenedores.md`, método, resultado y límites sin nombrar proyectos
  - Evidencia: `docs/evaluacion-contenedores.md` y `contenedores/RESULTADOS.md` del laboratorio privado; lo hizo la sesión (Sonnet)
- [x] 1.2 Llevar a Diego lo que el contraste cambie del borrador
  - Evidencia: Diego aprobó la excepción para bases de terceros («por el momento») y pidió considerar el digest con actualización automática, la reconstrucción periódica y el escaneo en cada construcción (2026-12-19)

## 2. Catálogo

- [x] 2.1 Test de anclas en `src/content.test.ts` (entradas e índice)
  - Evidencia: test «the container rules keep their anchors and the index points to them», en rojo antes de crear el archivo
- [x] 2.2 Escribir `standards/infrastructure.md` con las entradas aprobadas
  - Evidencia: `standards/infrastructure.md`; el test de anclas en verde
- [x] 2.3 Índice de `global/METODO.md` y tablas de `standards/README.md` y `docs/modulos.md`
  - Evidencia: índice de `global/METODO.md`, `standards/README.md` y `docs/modulos.md`
- [x] 2.4 Punteros desde `standards/architecture.md`, la plantilla `CLAUDE.md` de `nuevo-proyecto` y las áreas de `evaluar-estandares`
  - Evidencia: `standards/architecture.md`, plantilla `CLAUDE.md` y descripción de `evaluar-estandares`

## 3. Verificación de los estándares

- [x] 3.1 Construcción, imagen de release, imagen base, verificación y ejecución: cada entrada tiene cuándo se exige y cómo se comprueba, probado con al menos un `Dockerfile` real
  - Evidencia: las cinco entradas adoptadas tienen «Cuándo se exige» y «Verificación»; usuario, secretos, escaneo y `docker stop` probados sobre imágenes reales (`docs/evaluacion-contenedores.md`). El job de CI aún no existe en ningún proyecto

## 4. Cierre

- [x] 4.1 Tests de la lógica central y del comportamiento clave
  - Evidencia: `src/content.test.ts`
- [x] 4.2 `npm run check` en verde
  - Evidencia: `npm run check`: 249 de 249
- [x] 4.3 `/revisar-cambio` (código y seguridad) por un agente o modelo distinto
  - Evidencia: `review.md`: subagente Claude Opus 5.5 en contexto limpio; 6 hallazgos, 3 corregidos (delegados) y 3 con decisión de Diego
- [x] 4.4 `ia_dev setup` y `doctor` en un home desechable, sin `CLAUDE_CONFIG_DIR`
  - Evidencia: `env -i HOME=<desechable>`: `setup --agente claude-code --yes` crea `standards/infrastructure.md` y `doctor` dice «Everything is up to date»
- [x] 4.5 `openspec validate --strict` y archivar el change
  - Evidencia: validación sin fallos; spec `infrastructure-standards` con su `## Purpose`
- [x] 4.6 RQ-026 en ✅
  - Evidencia: `docs/REQUIREMENTS.md`
- [x] 4.7 PR con `Closes #15` y CI en verde
  - Evidencia: PR #17, CI en verde
