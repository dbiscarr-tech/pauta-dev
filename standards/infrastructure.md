# Infraestructura

Reglas para construir y desplegar infraestructura. Formato y estados: `README.md`.

## Contenedores

El porqué de estas reglas, con lo que se midió: `docs/evaluacion-contenedores.md` del repositorio de pauta-dev.

### Construcción de la imagen
- Estándar: «Building best practices» de Docker y «Docker Security Cheat Sheet» de OWASP · Estado: adoptado (2026-12-19)
- Cuándo se exige: todo `Dockerfile` cuya imagen se despliega o se distribuye
- Descartado: una sola etapa con las herramientas de construcción; secretos en `ARG`, `ENV` o en un archivo que se borra después
- Implementación: varias etapas. Primero lo que casi no cambia (manifiestos e instalación de dependencias) y después el código. `USER` sin privilegios (con UID numérico si la base no trae usuarios) y código que ese usuario no puede modificar. `.dockerignore` que excluye al menos `.git` y `.env`. Secretos de construcción solo con `--mount=type=secret` (exige BuildKit; algunos servicios de construcción usan el constructor clásico). Un secreto que llegó a una imagen se reemplaza por otro
- Verificación: la imagen corre con un usuario que no es root; `docker history` no muestra secretos

### Imagen de release
- Estándar: «Building best practices» de Docker · Estado: adoptado (2026-12-19)
- Cuándo se exige: la imagen que se despliega o se distribuye; no las de desarrollo ni las de tareas de operación, que no se publican como release
- Descartado: herramientas «por si acaso»; para depurar se usa una etapa o una imagen aparte
- Implementación: la etapa final lleva solo el programa, su runtime y las dependencias de producción: sin compilador, fuentes, dependencias de desarrollo, herramientas de depuración, cachés, pruebas ni registros, y sin el gestor de paquetes del runtime si la imagen no lo usa al ejecutar (en Node, quitar `npm`, `npx` y `yarn`: traen sus propias vulnerabilidades). Los paquetes del sistema, solo los necesarios, con `apt-get update`, `install --no-install-recommends` y borrado de las listas en un mismo `RUN`; borrar en una capa posterior no reduce la imagen. `.dockerignore` deja fuera todo lo que la construcción no usa. Con una base de un producto de terceros (excepción por ahora, 2026-12-19), esto se exige a lo que agrega tu `Dockerfile`: lo que trae la base no se quita, y sus vulnerabilidades siguen contando en la verificación
- Verificación: el CI informa el tamaño en cada construcción (no bloquea); en el contenido de la imagen no hay nada de lo anterior

### Imagen base
- Estándar: imagen oficial de una versión con soporte (LTS donde la hay), fijada por versión y digest, con actualización automática (Dependabot `docker` o Renovate) · Estado: adoptado (2026-12-19)
- Cuándo se exige: la misma condición de la construcción
- Descartado: etiqueta flotante; digest sin actualización automática (deja de recibir parches); Alpine en Node (sus binarios `musl` son «Experimental» según `docker-node`), salvo necesidad medida de tamaño y dependencias nativas probadas
- Implementación: un binario estático va sobre una base vacía o sin distribución, con los certificados raíz; lo que necesita runtime (Node, Python), sobre la variante Debian `slim`. Las imágenes endurecidas o sin distribución para runtimes quedan en evaluación. La base va escrita entera en la línea `FROM`, con etiqueta y digest: Dependabot no actualiza la que llega por un `ARG`. La base vacía o sin distribución de un binario estático cumple la regla. Con una base de un producto de terceros (excepción por ahora, 2026-12-19) vale la imagen que publica el fabricante, con etiqueta, digest y actualización automática
- Verificación: cada `FROM` que trae una imagen de un registro lleva digest (no aplica a `scratch` ni a una etapa anterior) y la actualización automática del repositorio alcanza a todas las bases

### Verificación de la imagen
- Estándar: escaneo con Trivy en el CI · Estado: adoptado (2026-12-19)
- Cuándo se exige: imagen que se despliega; se escanea cada vez que se construye: en los PR que tocan el `Dockerfile`, las dependencias o la base, en cada release y en una reconstrucción semanal
- Descartado: fallar por vulnerabilidades sin arreglo (bloquea sin que haya qué hacer)
- Implementación: el CI construye la imagen; falla con vulnerabilidades altas o críticas que ya tienen arreglo y revisa la configuración del `Dockerfile`. La reconstrucción semanal corre aunque el código no cambie, sin caché: vuelve a escanear y toma los parches de los paquetes que instala el `Dockerfile`. Con el digest fijado, los parches de la base llegan solo por el PR de actualización automática. La reconstrucción semanal no publica: los arreglos salen por el release normal. Una excepción lleva motivo, fecha de vencimiento y la aprobación del dueño, anotada en el PR; el agente no la agrega por su cuenta. Trivy y sus acciones se fijan por digest o SHA (en marzo de 2026 se publicaron versiones maliciosas)
- Verificación: el job existe en el CI del proyecto y está en verde

### Ejecución del contenedor
- Estándar: «Docker Security Cheat Sheet» de OWASP · Estado: adoptado (2026-12-19)
- Cuándo se exige: al definir el arranque de la imagen, un despliegue o un `compose`
- Descartado: forma shell en `CMD` o `ENTRYPOINT`; `npm start` como comando
- Implementación: `CMD` y `ENTRYPOINT` en forma exec. La aplicación atiende `SIGTERM` y termina las peticiones en curso (en Node el manejador es obligatorio: no está hecho para ser el PID 1 y, si además se usa un proceso de inicio como `--init` o tini, este solo reenvía la señal y no lo reemplaza). La verificación de salud se declara donde la lee la plataforma (sondas del orquestador o del servicio administrado; `HEALTHCHECK` para Docker y Compose). Límites de memoria y CPU; sin modo privilegiado ni socket de Docker; sistema de archivos de solo lectura y sin capacidades extra donde la plataforma lo permita
- Verificación: `docker stop` termina antes del plazo, sin `SIGKILL` (código de salida distinto de 137)

### Firma y procedencia (SBOM y atestaciones)
- Estándar: atestaciones de procedencia y SBOM · Estado: en evaluación (2026-12-19)
- Cuándo se exige: cuando otra parte deba comprobar el origen de la imagen
- Descartado: —
- Implementación: las atestaciones de GitHub en repositorios privados exigen Enterprise Cloud
- Verificación: —
