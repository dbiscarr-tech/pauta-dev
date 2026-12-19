---
name: documentar-entrega
description: Escribe o actualiza en docs/entrega/ el paquete de documentación para el área de desarrollo que recibe el código de un proyecto (traspaso, arquitectura, operación, integraciones, seguridad y privacidad, roadmap), derivado del código y comprobado contra él, sin depender del entorno ni de la metodología de quien lo entrega. No cambia código. Usar cuando el dueño pida documentar un proyecto para entregarlo, traspasarlo a otro equipo o a un cliente, o actualizar esa documentación antes de una entrega.
argument-hint: '[actualizar] (sin argumento, crea el paquete o lo actualiza si ya existe)'
---

# /documentar-entrega

Deja en `docs/entrega/` lo que un equipo que no conoce el proyecto ni a su autor necesita para recibirlo: qué es, cómo está hecho, cómo se opera, qué falta y qué riesgos tiene. Es distinto de `/document-feature` (una funcionalidad, con guía de usuario y capturas) y de `/recorrido-arquitectura` (un caso de uso, para aprender o auditar).

## Reglas
- **No cambia código.** Solo escribe `docs/entrega/` y el enlace desde el `README.md` del proyecto. Lo que encuentre mal en el código se anota como riesgo o pendiente, no se arregla.
- **Lector: un desarrollador de otra organización.** No conoce a la persona dueña del repositorio, sus estándares, sus skills ni su flujo. Por eso:
  - nada de rutas fuera del repositorio (`~/.claude/…`, carpetas de otros proyectos), ni nombres de skills o comandos de agentes como si el lector los tuviera;
  - cada término propio del proyecto se explica la primera vez (qué es un «paquete de vacantes», qué es un RQ);
  - los comandos se copian completos, como se ejecutan desde la raíz.
- **Hechos del código, no de memoria.** Cada dato (archivo, función, tope, variable de entorno, encabezado, ruta, versión, conteo de tests) se lee en esta sesión antes de escribirlo. Las reglas del proyecto, el `README.md` y la memoria orientan, pero no son evidencia: pueden estar atrasados.
- **Tres clases de contenido, siempre distinguibles:**
  - hecho comprobado en el código: texto normal;
  - lo que no se pudo confirmar leyendo el código (configuración del hosting, acuerdos con el cliente): marcado **«por confirmar»**;
  - juicio del autor (riesgos, recomendaciones, orden sugerido): dentro de `<!-- manual -->` … `<!-- /manual -->`.
- **Decir lo que no existe.** Lo que el lector esperaría y no está (sesión, pantalla de administración, sincronización automática, métricas, pruebas de carga) se nombra como «No existe», no se omite.
- **Sin credenciales** ni URLs con contraseña, ni datos personales reales. Si una credencial pasó por la sesión, el documento solo dice que hay que revocarla.
- **Marcas:** las reglas de «Marcas» de las reglas globales del agente, si las tiene, valen también aquí.
- **Idioma:** el del resto de la documentación del proyecto (por omisión, español).

## Pasos

### 1. Preparar
- Rama `docs/entrega` desde `main` al día (o la que indique el dueño). Si ya existe `docs/entrega/`, es una actualización: ir a «Actualizar».
- Anotar el commit base (`git rev-parse --short HEAD`), la fecha y la versión de `package.json`.
- Preguntar al dueño solo lo que cambia el contenido y no está en el repositorio: quién recibe (área interna del cliente, otro proveedor), y si hay algo que no deba salir.

### 2. Leer el proyecto
En este orden, anotando la evidencia (`archivo:línea`) de lo que después se afirma:
1. `package.json` (scripts, versiones, `engines`, qué es dependencia de producción y qué de desarrollo), `README.md`, `AGENTS.md`, `CLAUDE.md`.
2. `docs/` completo: requerimientos, descubrimiento, decisiones, operación.
3. Estructura de `src/` y los tests de guardia (arquitectura, migraciones, encabezados, patrones de interfaz): qué regla hace cumplir cada uno y sus excepciones.
4. Esquema de la base y migraciones.
5. Cada módulo: su dominio y lo que exporta su `server.ts`.
6. Rutas y páginas: qué expone cada una, con o sin sesión.
7. Integraciones: formato de entrada, validaciones, qué pasa cuando falla.
8. Infraestructura de despliegue: `Dockerfile` (qué entra en la imagen final y qué no), `docker-compose.yml`, configuración del hosting, CI, actualización de dependencias.
9. Todas las variables de entorno: `grep -rhoE "process\.env\.[A-Z_]+"` sobre `src/`, `scripts/` y la configuración, más las que se leen de un objeto `env` pasado como parámetro.
10. Specs vivas y changes archivados de OpenSpec, si los hay; issues abiertos (`gh issue list`).
11. `npm run check` y `npm audit --omit=dev --audit-level=high`: el resultado real, con el conteo de tests.

### 3. Escribir
Un archivo por tema, numerados. Quitar el que no aplique (un proyecto sin integraciones no lleva el 04) y renombrar el 04 según la integración real; no agregar archivos sin contenido.

| Archivo | Contenido |
|---|---|
| `README.md` | Índice con «para qué sirve» cada documento, cómo leerlos (pie de trazabilidad, bloques `manual`, «por confirmar») y dónde está el historial del proyecto |
| `01-traspaso.md` | Qué es · tabla de estado por capacidad (Hecho / **No existe**) con la versión y el resultado de `check` · «Qué tiene que saber antes de tocar nada» · cómo empezar en 10 minutos · mapa del repositorio · **Metodología** (abajo) · qué resolver antes de producción (`manual`) |
| `02-arquitectura.md` | Visión general y diagrama · capas y regla de dependencias (tabla: puede / no puede importar) con las excepciones vigentes · módulos · modelo de datos y migraciones · flujos principales de punta a punta · interfaz · observabilidad · decisiones de diseño · puntos a revisar (`manual`) |
| `03-operacion.md` | Requisitos · variables de entorno (tabla) · desarrollo local · despliegue por cada destino · migraciones · configuración · carga de datos · monitoreo · respaldo y reversión · tareas periódicas (cuándo, qué, quién lo hace hoy) |
| `04-integracion-<sistema>.md` | Situación actual · formato real de entrada · reglas de traducción al modelo · qué cambiaría con la integración definitiva · riesgos (`manual`) |
| `05-seguridad-y-privacidad.md` | Superficie expuesta (tabla de rutas) · controles existentes y el test que los protege · lo que **no** está en el código y hay que poner · datos personales · reporte de vulnerabilidades · evaluación (`manual`) |
| `06-roadmap.md` | Hecho (por requerimiento y versión) · pendiente (con su issue y de qué depende) · lo que falta para producción aunque no sea un requerimiento (`manual`) · decisiones abiertas · cómo seguir registrando el trabajo |

**Metodología (en `01-traspaso.md`).** El área receptora puede trabajar con cualquier método, así que el documento separa:
- lo que es **del flujo del autor** y se puede reemplazar: una tabla con cada artefacto (registro de requerimientos, OpenSpec y su paso del CI, plantilla de PR, archivos para agentes de código, convención de ramas y commits, issues y tablero), qué es y qué hacer con él si el equipo usa otra metodología;
- lo que **conviene conservar** con cualquier metodología porque protege el código: el gate de calidad, los tests de guardia (cambiar una regla es editar el test a propósito, no saltárselo) y las migraciones que solo agregan;
- equivalencias para planificar: un requerimiento pendiente como épica, las specs como criterios de aceptación, la definición de terminado escrita en una frase, sin remitir a archivos de fuera.

**Pie de trazabilidad**, al final de cada documento:
```
## Pie de trazabilidad

- Escrito contra el commit `<hash>` (<fecha>), versión <x.y.z>.
- Fuentes: <archivos de los que se derivó>.
```

### 4. Comprobar
Releer cada documento como si no se hubiera escrito y verificar contra el código, no contra las notas del paso 2:
- cada ruta de archivo existe y cada función nombrada se exporta donde se dice (un solo comando que lo liste);
- cada número (topes, plazos, puertos, conteos) coincide con su constante;
- cada comando existe en `package.json` y sus opciones son las del script;
- «sin dependencias», «solo lectura», «nunca», «único»: buscar el contraejemplo antes de dejarlo (un `import` de una librería, un segundo escritor);
- lo que se dice de la imagen o del despliegue sale del `Dockerfile` y de la configuración, incluido **lo que la imagen no trae** (scripts, dependencias de desarrollo) y desde dónde se corre entonces;
- los enlaces entre documentos resuelven;
- no quedó ninguna ruta fuera del repositorio ni una credencial: `grep -rnE "~/|/home/|postgres://[^ ]*:[^ ]*@[^h]" docs/entrega`.

Lo que no pase se corrige en el documento. Si revela un problema del código, va a los riesgos.

### 5. Cerrar
- Enlazar `docs/entrega/README.md` desde el `README.md` del proyecto.
- `npm run check`, commit `docs: …` y PR según el flujo de las reglas globales del agente (quién hace el merge lo fija «Who decides the merge» de las reglas del método). Es documentación: no lleva requerimiento, issue ni change de OpenSpec.
- En el chat: qué se escribió, qué correcciones salieron del paso 4 y la lista de lo que el dueño tiene que mirar antes de entregar: los bloques `manual`, cada «por confirmar» y lo que haya que revocar o definir.

## Actualizar
Cuando `docs/entrega/` ya existe:
1. Leer el commit de cada pie de trazabilidad y ver qué cambió en sus fuentes: `git diff --stat <commit>..HEAD -- <fuentes>`; además, `git log --oneline <commit>..HEAD` para lo que no estaba en ninguna fuente (un módulo, una ruta o un requerimiento nuevo).
2. Reescribir solo las secciones afectadas y repetir el paso 4 sobre ellas. La tabla de estado, el conteo de tests, la versión y el roadmap se revisan siempre.
3. **No tocar los bloques `manual`**: son del dueño. Si un cambio del código deja uno desactualizado, avisarlo en el chat en vez de reescribirlo.
4. Cerrar un «por confirmar» solo con evidencia nueva.
5. Actualizar el pie de cada documento revisado, también el de los que no cambiaron (queda dicho que se contrastaron con el commit nuevo).
