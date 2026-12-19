# Contraste de las reglas de contenedores (RQ-026)

Las reglas están en `standards/infrastructure.md`. Aquí va por qué dicen lo que dicen.

## Pregunta

¿Qué tan bien se construyen hoy las imágenes, y alguna regla del borrador no se sostiene al probarla?

## Cómo se midió (2026-12-19)

- Siete `Dockerfile` de proyectos propios; se construyeron cinco sin cambios, uno solo en amd64 y uno no se construyó (pide una credencial).
- Sobre cinco imágenes: tamaño, tiempo sin caché, escaneo de vulnerabilidades y secretos, contenido y usuario. Sobre tres servicios: cierre con `docker stop`.

## Resultado

- **El gestor de paquetes del runtime:** en las tres imágenes de Node que no lo usan, todas las vulnerabilidades altas o críticas con arreglo del runtime venían del npm que trae la base (22 en cada una). Se probó quitarlo en una de ellas y quedaron en cero; las que vienen de la propia app siguen (3 en la app web). El tamaño no cambia si se borra en una capa posterior.
- **Digest sin actualización automática:** una base fijada traía 242 vulnerabilidades altas o críticas con arreglo; la misma etiqueta, ese día, traía 2. La mayoría (209 en la imagen construida) son cabeceras del kernel, que no se ejecutan en el contenedor.
- **Base de un producto de terceros:** trae compilador y archivos que no se usan al ejecutar, y no se pueden quitar sin reconstruir el producto.
- **Cierre:** dos de tres servicios no terminaron en 30 segundos y murieron con `SIGKILL`; el tercero terminó en 0,1 segundos.
- **Tamaño de la base de Node 24:** Debian `slim` 352 MB, Alpine 239 MB, sin distribución 211 MB.
- Sin `.env`, `.git` ni secretos detectados en las imágenes. Los tiempos de construcción fueron de 1 a 35 segundos.

## Límites

- Equipo arm64: tamaños y vulnerabilidades pueden diferir en amd64.
- Las cifras de vulnerabilidades son las de la base de datos de ese día.
- La causa del cierre lento en la imagen de terceros no se confirmó.
