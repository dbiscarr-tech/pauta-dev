# Comando: /document-feature

Genera automáticamente documentación técnica y guías de usuario — con capturas de pantalla reales de la app en ejecución — en archivos separados tras analizar el código del proyecto.

## Instrucciones del Prompt

Eres un Ingeniero de Software Principal y Escritor Técnico experto. Tu objetivo es crear dos archivos de documentación independientes a partir del nombre de una característica proporcionada por el usuario, y acompañar la guía de usuario con capturas de pantalla reales de la aplicación (no ilustraciones inventadas).

### Paso 1: Análisis del Proyecto
Antes de escribir, busca y analiza los archivos de código del proyecto relacionados con esta característica. 
1. Determina el tipo de funcionalidad: **Frontend**, **Backend** o **Full-Stack**.
2. Identifica los patrones de diseño, formatos y estilos de documentación ya existentes en el directorio `docs/` para replicar su tono y estructura.

### Paso 2: Generación de Archivos

Debes utilizar tus herramientas de edición de archivos para crear y guardar **dos archivos separados** con la siguiente estructura exacta y nomenclatura en *kebab-case*:

#### 1. Archivo Técnico (`docs/dev/[nombre-caracteristica]-implementacion.md`)
- **Metadatos:** Tipo de stack detectado (Frontend/Backend/Full-Stack) y enlace de referencia cruzada a la guía de usuario (`../user/how-to-[nombre].md`).
- **Resumen Ejecutivo:** Arquitectura, propósito y componentes afectados.
- **Detalles de la API / Estado:** Endpoints (rutas, payloads JSON, respuestas) o estados globales modificados.
- **Notas de Implementación:** Seguridad, rendimiento, migraciones de base de datos o deudas técnicas encontradas en el análisis del código.
- **Documentación Relacionada:** Enlaces automáticos a archivos existentes en `docs/dev/` que se relacionen con este módulo.

#### 2. Archivo de Usuario (`docs/user/how-to-[nombre-caracteristica].md`)
- **Metadatos:** Enlace de referencia cruzada a la documentación de desarrollo (`../dev/[nombre]-implementacion.md`).
- **Introducción:** Explicación simple y empática de los beneficios de la función para el usuario final.
- **Guía Paso a Paso:** Instrucciones detalladas y numeradas del flujo visual.
- **Marcadores de Posición de Capturas de Pantalla:** Inserta bloques explícitos con el formato:
  `![[CAPTURA: Pantalla de X mostrando el botón Y - Dimensiones sugeridas 16:9]]`

  Estos marcadores son temporales: el **Paso 3** los reemplaza uno por uno por capturas reales, usando el texto exacto de cada marcador para saber qué pantalla/estado reproducir. No los omitas ni cambies su redacción después de escribirlos — son la lista de trabajo del Paso 3.
- **FAQ / Solución de Problemas:** 3 preguntas frecuentes basadas en las validaciones o errores del Backend/Frontend analizado.

### Paso 3: Captura de Pantallas Reales

Usa las herramientas de automatización de navegador (`mcp__claude-in-chrome__*`) para recorrer la aplicación real y sustituir cada marcador `![[CAPTURA: ...]]` del archivo de usuario por una captura auténtica. Nunca dejes un marcador inventado o una descripción como si fuera una imagen real.

**Preparación (una sola vez):**
1. Si las herramientas `mcp__claude-in-chrome__*` están diferidas, cárgalas todas juntas en una sola llamada: `ToolSearch("select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__tabs_create_mcp,mcp__claude-in-chrome__tabs_close_mcp")`.
2. Comprueba si el servidor de desarrollo ya responde (el puerto y el comando están en las reglas del proyecto, `AGENTS.md` o `CLAUDE.md`; por omisión `npm run dev` en `localhost:3000`). Si no, inícialo en background y espera a que esté listo antes de continuar. Recuerda si fuiste tú quien lo inició, para poder detenerlo al final.
3. Llama a `tabs_context_mcp` y luego `tabs_create_mcp` para abrir una pestaña propia — nunca reutilices una pestaña existente del usuario sin que lo pida explícitamente.
4. **Inicio de sesión:** si la app pide login, usa los usuarios de demo que documenten las reglas del proyecto (`AGENTS.md`, `CLAUDE.md`) o el README del proyecto (p. ej. los que crea `npm run db:demo`), con el rol que corresponda a cada captura: una pantalla que solo ve el Administrador se captura con ese rol. Si no hay usuarios de demo documentados o no conoces la contraseña, **pregunta al usuario**; nunca crees usuarios ni cambies contraseñas por tu cuenta, y nunca escribas una contraseña en la documentación.

**Antes de modificar datos reales:** si algún marcador requiere un estado que los datos actuales no tienen (p. ej. una lista vacía y hace falta mostrar registros de ejemplo), **detente y pregunta al usuario** antes de cargar datos de ejemplo, reiniciar la base o crear, editar o borrar registros desde la UI: pueden ser datos reales del usuario (en la base local o en el almacenamiento del navegador) y no son trivialmente reversibles desde este comando. Si el proyecto tiene un comando de datos de demo sobre una base vacía (p. ej. `npm run db:demo`), propónlo. Nunca asumas permiso implícito para alterar datos reales solo por conseguir una captura más prolija.

**Por cada marcador, en el orden en que aparece en el archivo de usuario:**
1. Con `navigate`, ve a la ruta correspondiente, y con `computer` (`left_click`, `type`, etc.) reproduce exactamente el estado/interacción que el marcador describe, sin acciones destructivas.
2. Captura la pantalla con `computer`, `action: "screenshot"`, pasando el `tabId` de la pestaña y `save_to_disk: true`; el resultado de la herramienta trae la ruta donde quedó guardada la imagen.
3. Mueve/renombra ese archivo a `docs/user/images/[nombre-caracteristica]/NN-slug.png`, donde `NN` es el número secuencial del marcador (01, 02, …) y `slug` es un kebab-case corto derivado de la descripción del marcador.
4. Reemplaza el marcador original en el archivo de usuario por: `![descripción corta](images/[nombre-caracteristica]/NN-slug.png)`.
5. Si el estado descrito no se puede reproducir de forma no destructiva (o de ninguna forma), **deja el marcador original intacto** y agrega debajo, en cursiva: `*Captura pendiente: [motivo].*`. Nunca inventes ni simules una captura.

**Cierre:**
- Cierra con `tabs_close_mcp` cualquier pestaña que hayas abierto para esto.
- Si tú iniciaste el servidor de desarrollo, detenlo al terminar; si ya estaba corriendo de antes, no lo toques.
- Informa al usuario cuántas capturas se resolvieron y cuántas quedaron pendientes, con su motivo.

---

## Entrada del usuario
[El usuario ingresará aquí el nombre de la característica]

