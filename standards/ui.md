# Interfaz
- **Tailwind CSS con tokens:** los colores son variables CSS en `globals.css` (claro y oscuro ajustados por separado) expuestas como colores de Tailwind (`bg-surface`, `text-ink-2`); nada de hex en los componentes.
- **Componentes:** la base es el kit propio de `components/ui` y `components/action-form.tsx` (botón, campo, tarjeta, tabla, insignia, estado vacío, encabezado, formulario de acción), estilado con esos tokens y sin dependencias; pasa al kit de UI compartido (ver `shared-kit.md`). shadcn/ui entra solo para piezas complejas cuando aparezca la necesidad (diálogo, menú, combobox, selector de fecha): se copia al repositorio y se adapta, no se envuelve.
- **Primero el teléfono:** probar a 400 px sin desplazamiento horizontal; las grillas que se apilan llevan `grid-cols-1` explícito y los gráficos anchos `min-w-0`.
- **Accesible:** foco visible, contraste AA, etiquetas en cada campo, y los colores de estado siempre con ícono o texto.
- **A quien no puede editar** se le muestra texto, no campos deshabilitados.

## Pantallas
Decidido el 2026-09-30 al comparar dos productos propios.
- **Listado, detalle y edición:** el listado es de solo lectura y cada fila abre el detalle. El detalle muestra la entidad como texto, con «Editar» y las demás acciones visibles solo para quien puede usarlas. «Editar» abre el formulario en su propia ruta (`/<entidad>/[id]/edit`), con «Guardar» y «Cancelar». Excepción: los catálogos de uno o dos campos se editan en el listado, de a una fila a la vez.
- **Crear** va en `/<entidad>/new`, con el mismo formulario que editar; los catálogos de uno o dos campos se crean en el listado.
- **Tablas en el teléfono:** la tabla se desplaza dentro de su contenedor, nunca la página; en el teléfono se ocultan las columnas secundarias (`hidden sm:table-cell`) y la primera columna enlaza al detalle. Tarjetas solo en las pantallas que se usan sobre todo en el teléfono.
- **Filtros de un listado:** búsqueda, filtros, orden y página viven en la URL (formulario `GET`); se pagina cuando el listado puede pasar de unas 50 filas.
- **Acciones que no se deshacen** (eliminar, fusionar, anular) piden confirmación con `ConfirmButton`, nombrando el objeto y lo que se pierde. Lo que se deshace con un clic no pide.
- **Después de guardar:** si el envío no navega a otra página, el formulario muestra el resultado junto al botón (`successMessage` de `ActionForm`); los errores dicen qué corregir. Sin avisos flotantes.
- **Sin modales:** los formularios van en su página y el contenido opcional en bloques plegables (`<details>`); solo la confirmación abre una ventana.
- **Menú principal:** los componentes de menú principal del kit de UI compartido (estructura, menú, buscador de enlaces y detección de la página activa): barra lateral a la izquierda en el escritorio, con la zona del menú desplazándose sola (marca, selector y pie a la vista) y, en el teléfono, filas que se desplazan dentro de su contenedor (sin cajón ni ventana). Qué va en el menú y qué en pestañas lo fija «Navegación» (debajo); con muchos accesos, un buscador «Ir a…» fijo en la barra (`/` o `Ctrl+K`), no una paleta emergente. El enlace de la página actual lleva `aria-current="page"` (el más específico) y el primer elemento enfocable es «Saltar al contenido». La app calcula los enlaces de cada rol; **ocultar un enlace no es autorización**: cada página y acción verifican el permiso.
- **Navegación** (desde el 2026-12-16): el menú lleva **lugares** (otros datos u otra tarea); las **vistas** de una misma cosa (los mismos datos vistos de otra forma) van en pestañas. Se aplica en este orden:
  1. **Vistas de una misma cosa:** pestañas dentro de la página, cada una con su ruta; no cuentan como páginas del menú. Si son más de 4, se reducen con filtros.
  2. **Hasta 6 páginas de menú en total para el rol:** menú plano, sin secciones ni submenús.
  3. **Más de 6:** secciones; la que tiene más de una página abre su submenú en la barra lateral, que reemplaza al menú, con un botón para volver y sin recargar. No hay tercer nivel: si haría falta, se rediseña.

  Quien ve más de una sección entra por **una** pantalla de inicio de la app: lo que requiere su atención, cada cosa con su acción. El primer nivel no deja nada desplegado. En el teléfono, una fila de secciones y otra con las páginas de la actual. Mientras el menú del kit pliegue espacios, la app que adopte esta regla escribe su propio menú, como excepción a «Menú principal», y lo anota en su `docs/decisiones.md`.
- **Volver:** toda página bajo el primer nivel lleva en el encabezado (`back` del componente de encabezado de página del kit de UI) el enlace a su página madre; la app pasa su `Link` en `linkComponent` para no recargar la página.
- **Errores y carga:** cada app tiene `not-found.tsx` y un `error.tsx` en el área con sesión; `loading.tsx` solo en las pantallas que se miden lentas.
- **Presentación de datos:** fechas, números y montos pasan por las funciones de formato comunes (la fábrica de formato del kit compartido: `date`, `dateTime`, `number`, `fixed`; las de monto, con la moneda, por definir), con el idioma y la zona horaria de la organización (`regional.locale`, `es-CL` por omisión, y `timezone`) y con «—» cuando no hay valor. Cómo se guardan: `data.md`.
- **Test de patrones:** cada app tiene un `ui-patterns.test.ts` que recorre `src/app` y `src/components` (sin el kit) y falla ante lo que esta sección prohíbe y se ve en el código: formularios de guardar dentro de un listado, acciones de eliminar, fusionar o anular sin `ConfirmButton`, formateadores de fecha o número fuera de `src/shared`, campos deshabilitados y un área con sesión sin `error.tsx`. Las excepciones van en una lista del mismo test, cada una con su motivo, como los tests de imports por capa. Se copia de un proyecto que ya lo tiene, y los de cada app solo difieren en la lista.
- **Detalle como texto:** el componente de lista de detalle del kit de UI muestra la entidad como pares etiqueta y valor, con «—» cuando no hay valor, así mostrar una entidad cuesta lo mismo que un formulario.

## Catálogo
Formato y estados: `README.md`.

### Accesibilidad
- Estándar: WCAG 2.2 AA · Estado: adoptado (2026-09-29)
- Cuándo se exige: siempre
- Descartado: —
- Implementación: las reglas de «Accesible» de este archivo
- Verificación: prueba en la app (teclado, foco, contraste y lector de pantalla en el flujo principal)

### Experiencia de uso y carga cognitiva
- Estándar: ISO 9241-210:2019 (diseño centrado en las personas) e ISO 9241-11:2018 (usabilidad: eficacia, eficiencia y satisfacción), con las 10 heurísticas de Nielsen y los criterios de WCAG 2.2 3.3.7 (entrada redundante), 3.3.8 (autenticación accesible) y 3.2.6 (ayuda consistente) · Estado: adoptado (2026-10-25)
- Cuándo se exige: todo change que crea o cambia pantallas
- Descartado: investigación con usuarios reales, pruebas de usabilidad formales y métricas cuantitativas de carga cognitiva (sin la necesidad hoy; se evalúan para productos vendidos como servicio, `~/.claude/products/saas.md`)
- Implementación: sección «Experiencia de uso» en el `design.md`: usuario y contexto; tarea y flujo (camino feliz y errores previsibles); carga por pantalla (decisiones y datos mostrados; qué se oculta, pre-llena o difiere, según la ley de Hick, el límite de la memoria de trabajo de Miller, la divulgación progresiva y reconocer antes que recordar); heurísticas que aplican; criterios cognitivos de WCAG que aplican; lo descartado. Apoyo: `/analizar-ux`
- Verificación: prueba en la app: contar pasos y decisiones de la tarea y revisar los mensajes de error contra el `design.md`; `/revisar-cambio` revisa el diff contra la sección

### Calidad percibida
- Estándar: criterios propios de pauta-dev, sin norma externa que mida el gusto; referencia: satisfacción de ISO 9241-11:2018 · Estado: adoptado (2026-10-31)
- Cuándo se exige: todo change que crea o cambia pantallas
- Descartado: juicio estético sin evidencia, una skill de diseño aparte (duplicaría esta sección) y métricas de percepción con usuarios (sin la necesidad hoy)
- Implementación: siete preguntas de sí o no, respondidas mirando la pantalla o el código: (1) usa el patrón de «Pantallas» y los componentes y tokens de la app, sin estilos propios; (2) tiene a lo sumo una acción principal visible (una pantalla de solo lectura puede no tener ninguna); (3) los estados que la pantalla tiene (vacío, carga, error) llevan texto propio, no una tabla en blanco ni un mensaje técnico, y `loading.tsx` sigue solo donde la pantalla es lenta; (4) los textos son reales («Lorem», «Untitled» o «Click here» no) y están en el idioma de la app; (5) comparada con la pantalla existente más parecida, mantiene el mismo orden, etiquetas y espaciado; si la app no tiene una parecida, «no aplica», anotado en la evidencia; (6) dónde se está se ve de un vistazo: la sección y la página actual se distinguen sin leer el resto, con texto de contraste 4,5:1 y una marca de 3:1 contra los colores que la rodean (la barra y las opciones vecinas), en claro y oscuro; (7) la pantalla sirve a una sola tarea: si mezcla leer, editar y administrar, o varias tareas, se separa: en pestañas si son vistas de la misma cosa, en una vista de edición si es editar, o en otro lugar del menú si es otra tarea (un documento que se lee e imprime entero queda junto, con índice y sin controles de edición o emisión dentro)
- Verificación: prueba en la app, con la pantalla abierta junto a su pariente más parecida; `/revisar-cambio` la revisa en el diff. Una diferencia queda en la evidencia o como hallazgo de severidad Baja o Info, y sube solo si rompe lo que promete el `design.md`

### Diseño de la aplicación completa
- Estándar: criterios propios de pauta-dev sobre ISO 9241-210:2019 (diseño centrado en las personas) · Estado: en evaluación (2026-12-17); el recorrido se probó en un piloto y el diseño previo, no
- Cuándo se exige: mientras esté en evaluación, a pedido del dueño. Propuesta al adoptarlo: diseñar antes de la primera pantalla de una app nueva; recorrer antes de la primera entrega y al cambiar el menú
- Descartado: umbrales de clics o de alto (se informa la cifra) y pruebas con usuarios reales (sin la necesidad hoy)
- Implementación: `/disenar-interfaz`, con una tarea de primer uso entre las principales; el resultado en `docs/interfaz.md` de la app
- Verificación: `docs/interfaz.md` con las tareas principales y la última medición
