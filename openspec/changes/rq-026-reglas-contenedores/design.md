## Context

El catálogo solo dice que la app corre en Docker con salida `standalone` (`standards/architecture.md`) y la plantilla de proyecto pide un `Dockerfile`. `setup` ya copia la carpeta `standards/` completa: un archivo nuevo no cambia el instalador.

## Goals / Non-Goals

**Goals:** pocas reglas que el agente aplique al construir, cada una con cuándo se exige y cómo se comprueba.
**Non-Goals:** orquestadores (Kubernetes no va por defecto, ver `standards/README.md`), red, almacenamiento, publicación de servicios y corregir proyectos existentes.

## Decisions

- **Un solo archivo, `standards/infrastructure.md`,** con la sección «Contenedores». Se divide solo si crece.
- **Un solo escáner, Trivy,** que ya se usa en otro proyecto propio y cubre imagen y configuración; no se agrega un linter aparte. En marzo de 2026 publicaron versiones maliciosas de Trivy y de sus acciones: se fija por digest o SHA, igual que cualquier otra acción o imagen del CI.

- **Cambios tras el contraste (Diego, 2026-12-19):** con una base de un producto de terceros, la regla de release se exige solo a lo que agrega el `Dockerfile` (excepción por ahora); la imagen se reconstruye cada semana y se escanea en cada construcción; la base va literal en `FROM`, porque Dependabot no resuelve un `ARG` (según issues y PR de otros proyectos, no su documentación oficial). Tras la revisión, Diego aprobó extender la excepción a la imagen base, que la reconstrucción semanal no publique y que toda excepción al escaneo lleve su aprobación. Las entradas vigentes son las de `standards/infrastructure.md`; las de abajo son el borrador aprobado.

## Arquitectura

No es una app: es contenido del catálogo. No cambia `src/domain/`.

## Estándares

Seguridad y entrega. Sin entrada en el catálogo; resultado de `/evaluar-estandares` (2026-12-19). **Borrador de las entradas, pendiente de la aprobación de Diego:**

### Construcción de la imagen
- Estándar: «Building best practices» de Docker y «Docker Security Cheat Sheet» de OWASP
- Cuándo se exige: todo `Dockerfile` cuya imagen se despliega o se distribuye
- Qué: multietapa; en el orden de las capas, primero lo que casi no cambia (manifiestos e instalación de dependencias) y después el código; `USER` sin privilegios, con UID numérico si la base no trae usuarios, y código que ese usuario no puede modificar; `.dockerignore` que excluye `.git` y `.env`; secretos de construcción solo con `--mount=type=secret`, nunca en `ARG`, `ENV` ni en un archivo que se borra después; un secreto que llegó a una imagen se reemplaza por otro
- Descartado: una sola etapa con las herramientas de construcción
- Límite: el montaje de secretos exige BuildKit; algunos servicios de construcción usan el constructor clásico

### Imagen de release: solo lo que ejecuta
- Estándar: «Building best practices» de Docker
- Cuándo se exige: la imagen que se despliega o se distribuye. No a las imágenes de desarrollo ni de tareas de operación, que no se publican como release
- Qué: la etapa final lleva solo el programa, su runtime y las dependencias de producción; sin compilador, fuentes, dependencias de desarrollo, herramientas de depuración, cachés, pruebas ni registros. Los paquetes del sistema, solo los necesarios, con `apt-get update`, `install --no-install-recommends` y borrado de las listas en un mismo `RUN` (borrar en una capa posterior no reduce la imagen). `.dockerignore` deja fuera todo lo que la construcción no usa
- Verificación: el CI informa el tamaño en cada construcción (no bloquea); en `docker history` y en el contenido de la imagen no hay nada de lo anterior
- Descartado: herramientas «por si acaso» en la imagen; para depurar se usa una etapa o imagen aparte

### Imagen base
- Estándar: imagen oficial de una versión LTS, fijada por versión y digest, con actualización automática (Dependabot `docker`)
- Cuándo se exige: la misma condición
- Qué: un binario estático va sobre una base vacía o sin distribución, con los certificados raíz; lo que necesita runtime (Node, Python), sobre la variante Debian `slim`
- Descartado: etiqueta flotante; Alpine en Node (sus binarios `musl` son «Experimental» según `docker-node`), salvo necesidad medida de tamaño y dependencias nativas probadas
- En evaluación: imágenes endurecidas o sin distribución para runtimes (Node, Python)

### Verificación de la imagen
- Estándar: escaneo con Trivy en el CI
- Cuándo se exige: imagen que se despliega, en los PR que tocan el `Dockerfile`, las dependencias o la base
- Qué: el CI construye la imagen; falla con vulnerabilidades altas o críticas que ya tienen arreglo, y revisa la configuración del `Dockerfile`; además escanea cada semana la imagen desplegada, aunque el código no cambie, y la reconstruye si hay arreglos; una excepción lleva motivo y fecha de vencimiento
- Descartado: fallar por vulnerabilidades sin arreglo (bloquea sin que haya qué hacer)

### Ejecución
- Estándar: «Docker Security Cheat Sheet» de OWASP
- Cuándo se exige: al definir el arranque de la imagen, un despliegue o un `compose`
- Qué: `CMD` y `ENTRYPOINT` en forma exec, sin un `npm start` intermedio; la aplicación atiende `SIGTERM` y termina las peticiones en curso (Node no está hecho para ser el PID 1: atiende la señal o usa un proceso de inicio como `--init` o tini); la verificación de salud se declara donde la lee la plataforma (sondas del orquestador o del servicio administrado; `HEALTHCHECK` para Docker y Compose); límites de memoria y CPU; sin modo privilegiado ni socket de Docker; sistema de archivos de solo lectura y sin capacidades extra donde la plataforma lo permita

### Firma y procedencia (SBOM y atestaciones)
- Estado propuesto: en evaluación. Las atestaciones de GitHub en repositorios privados exigen Enterprise Cloud.

### Fuentes (consultadas el 2026-12-19)
- https://docs.docker.com/build/building/best-practices/ (sin fecha visible)
- https://docs.docker.com/build/building/secrets/ (sin fecha visible)
- https://docs.docker.com/reference/dockerfile/ (sin fecha visible)
- https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md (sin fecha visible)
- Recomendaciones de optimización que aportó Diego (transcripción de un video). El orden de las capas por la caché sale de ahí: la página de buenas prácticas no fija la regla
- https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html (sin fecha visible)
- https://github.com/nodejs/docker-node/blob/main/README.md (sin fecha visible)
- https://learn.microsoft.com/en-us/azure/container-apps/health-probes (2026-03-25; usa sondas propias y no menciona `HEALTHCHECK`)
- https://docs.github.com/en/actions/concepts/security/artifact-attestations
- https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23 (marzo de 2026; visto solo en los resultados de búsqueda)

## Risks / Trade-offs

- Una base sin shell dificulta depurar en producción → la depuración usa una imagen aparte.
- Fijar por digest detiene los parches de la base → la actualización automática abre PR que alguien tiene que revisar.
- Construir y escanear en el CI gasta minutos en repositorios privados → solo en los PR que tocan la imagen.
- Docker recomienda Alpine en general; para Node manda el soporte del propio Node.
