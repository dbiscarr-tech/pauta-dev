## Context

El catálogo solo dice que la app corre en Docker con salida `standalone` (`standards/architecture.md`) y la plantilla de proyecto pide un `Dockerfile`. `setup` ya copia la carpeta `standards/` completa: un archivo nuevo no cambia el instalador.

## Goals / Non-Goals

**Goals:** pocas reglas que el agente aplique al construir, cada una con cuándo se exige y cómo se comprueba.
**Non-Goals:** orquestadores (Kubernetes no va por defecto, ver `standards/README.md`), red, almacenamiento, publicación de servicios y corregir proyectos existentes.

## Decisions

- **Un solo archivo, `standards/infrastructure.md`,** con la sección «Contenedores». Se divide solo si crece.
- **Un solo escáner, Trivy,** que ya se usa en otro proyecto propio y cubre imagen y configuración; no se agrega un linter aparte. En marzo de 2026 publicaron versiones maliciosas de Trivy y de sus acciones: se fija por digest o SHA, igual que cualquier otra acción o imagen del CI.

## Arquitectura

No es una app: es contenido del catálogo. No cambia `src/domain/`.

## Estándares

Seguridad y entrega. Sin entrada en el catálogo; resultado de `/evaluar-estandares` (2026-12-19). **Borrador de las entradas, pendiente de la aprobación de Diego:**

### Construcción de la imagen
- Estándar: «Building best practices» de Docker y «Docker Security Cheat Sheet» de OWASP
- Cuándo se exige: todo `Dockerfile` cuya imagen se despliega o se distribuye
- Qué: multietapa, con solo lo de ejecución en la imagen final; `USER` sin privilegios y código que ese usuario no puede modificar; `.dockerignore` que excluye `.git` y `.env`; secretos de construcción solo con `--mount=type=secret`, nunca en `ARG`, `ENV` ni en un archivo que se borra después
- Descartado: una sola etapa con las herramientas de construcción
- Límite: el montaje de secretos exige BuildKit; algunos servicios de construcción usan el constructor clásico

### Imagen base
- Estándar: imagen oficial de una versión LTS, fijada por versión y digest, con actualización automática (Dependabot `docker`)
- Cuándo se exige: la misma condición
- Qué: en Node, la variante Debian `slim`
- Descartado: etiqueta flotante; Alpine en Node (sus binarios `musl` son «Experimental» según `docker-node`), salvo necesidad medida de tamaño y dependencias nativas probadas
- En evaluación: imágenes endurecidas o sin distribución

### Verificación de la imagen
- Estándar: escaneo con Trivy en el CI
- Cuándo se exige: imagen que se despliega, en los PR que tocan el `Dockerfile`, las dependencias o la base
- Qué: el CI construye la imagen; falla con vulnerabilidades altas o críticas que ya tienen arreglo, y revisa la configuración del `Dockerfile`; una excepción lleva motivo y fecha de vencimiento
- Descartado: fallar por vulnerabilidades sin arreglo (bloquea sin que haya qué hacer)

### Ejecución
- Estándar: «Docker Security Cheat Sheet» de OWASP
- Cuándo se exige: al definir un despliegue o un `compose`
- Qué: la verificación de salud se declara donde la lee la plataforma (sondas del orquestador o del servicio administrado; `HEALTHCHECK` para Docker y Compose); límites de memoria y CPU; sin modo privilegiado ni socket de Docker; sistema de archivos de solo lectura y sin capacidades extra donde la plataforma lo permita

### Firma y procedencia (SBOM y atestaciones)
- Estado propuesto: en evaluación. Las atestaciones de GitHub en repositorios privados exigen Enterprise Cloud.

### Fuentes (consultadas el 2026-12-19)
- https://docs.docker.com/build/building/best-practices/ (sin fecha visible)
- https://docs.docker.com/build/building/secrets/ (sin fecha visible)
- https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html (sin fecha visible)
- https://github.com/nodejs/docker-node/blob/main/README.md (sin fecha visible)
- https://learn.microsoft.com/en-us/azure/container-apps/health-probes (2026-03-25; usa sondas propias y no menciona `HEALTHCHECK`)
- https://docs.github.com/en/actions/concepts/security/artifact-attestations
- https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23 (marzo de 2026; visto solo en los resultados de búsqueda)

## Risks / Trade-offs

- Fijar por digest detiene los parches de la base → la actualización automática abre PR que alguien tiene que revisar.
- Construir y escanear en el CI gasta minutos en repositorios privados → solo en los PR que tocan la imagen.
- Docker recomienda Alpine en general; para Node manda el soporte del propio Node.
