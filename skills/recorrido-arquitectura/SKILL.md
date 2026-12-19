---
name: recorrido-arquitectura
description: Analiza sin modificar código cómo está implementado un caso de uso de punta a punta (usuario → UI → acción → autorización → dominio → datos → base → UI) y lo contrasta con las reglas de «Arquitectura del código». Usar cuando el dueño pida entender, revisar o auditar la arquitectura de una operación o caso de uso, o antes de migrar un módulo a src/modules.
argument-hint: '"<caso de uso>" (p. ej. "Completar una iniciativa")'
---

# /recorrido-arquitectura

Sirve para aprender arquitectura sobre el código real y para dejar la foto «antes» de migrar un módulo: el mismo recorrido, repetido después del refactor, muestra qué mejoró.

## Reglas
- **Solo lectura.** No editar código, no crear ramas ni commits. El único archivo que se escribe es el informe (paso 6).
- **No proponer refactor** salvo que el dueño lo pida. Las oportunidades de simplificación se anotan como observaciones.
- **Cada afirmación con evidencia leída:** `archivo:línea` de código abierto en esta sesión, no de memoria ni de las reglas del proyecto sin verificar. Lo que no se pudo confirmar se marca como duda («confirmar con la spec»).
- **La vara de medir** son, leídas al empezar (no copiadas aquí):
  - «Arquitectura del código», en `~/.claude/standards/architecture.md`;
  - la sección de arquitectura de las reglas del proyecto (`AGENTS.md`, `CLAUDE.md`);
  - la spec viva del módulo en `openspec/specs/` si existe.

## Pasos

### 1. Precisar el caso
Qué dato o estado cambia (p. ej. `initiatives.status = "done"`) y quién lo hace. Si el caso es ambiguo o hay varios candidatos, preguntar antes de seguir.

### 2. Encontrar todas las entradas
- Buscar **todos los escritores** del dato: `update(<tabla>)`, `insert(<tabla>)`, el literal del estado, server actions, rutas API, scripts y seeds.
- Listar los caminos (por rol, por formulario, por pantalla) y cuáles **no** pueden llevar al resultado (p. ej. un atajo que solo cambia el avance).
- Elegir el camino principal y marcar dónde se separan los demás.

### 3. Seguir el camino, paso por paso
Capas, las que existan:

Usuario → página (Server Component) → formulario (Client Component) → server action o ruta → transacción y auditoría → autorización → validación de entrada → operación del módulo → reglas puras → acceso a datos (ORM) → base (restricciones, triggers) → resultado → actualización de la UI (revalidación, lo que cambia en pantalla).

Para **cada paso**:
1. archivo (enlace `archivo:línea`)
2. función
3. responsabilidad
4. qué decisión de negocio toma (o «ninguna»)
5. dependencias
6. si está acoplado a otra capa, y si ese acoplamiento es deliberado
7. qué principio arquitectónico aplica
8. qué problema existiría si esta responsabilidad estuviera en otra capa (un ejemplo concreto, no teoría)

### 4. Efectos derivados
Quién **lee** el dato cambiado y deriva algo de él: paneles, informes, seguimiento, listas de pendientes. Distinguir lo que se calcula al leer de lo que se escribe, y anotar si falta un hecho fechado (p. ej. no hay «cuándo se completó»).

### 5. Hallazgos
Revisar cada categoría con estas preguntas. Si una no tiene hallazgos, decirlo.
- **Reglas de negocio duplicadas:** buscar el literal de la condición (p. ej. `"done"`, `notInArray(status, …)`) en todo `src/` y contar las definiciones de la misma idea. Lo mismo para la lista de estados (enum de la base, etiquetas, zod, tipos).
- **Reglas en la UI que deberían estar en el servidor:** condiciones de una página que habilitan una acción. Abrir esa acción y comprobar si el servidor repite la condición.
- **Lógica de negocio dentro de queries:** filtros `WHERE` que codifican reglas del dominio fuera del módulo dueño. El alcance (plan, visibilidad) en el `WHERE` es aceptable.
- **Lógica de persistencia dentro del dominio:** el archivo de reglas puras importa la base u otras capas, o al revés, hay reglas de negocio en `server.ts` que no son puras ni tienen test propio.
- **Dependencias hacia afuera:** el dominio importa tipos del esquema de la base (los valores deben definirse en el dominio y el esquema importarlos), o un módulo importa el SDK de un tercero en vez de usar un puerto con su adaptador en `src/integrations/<proveedor>/`.
- **Validaciones duplicadas:** una tabla por dato con cada lugar que lo valida (HTML, zod, dominio, restricción de la base) y cuál falta.
- **Autorización:**
  - un POST directo a **cada** acción que toca el dato, incluidas las rápidas o secundarias;
  - invariantes que una acción rompe porque otra las supone (p. ej. «completada = 100 %»);
  - lectura, verificación y escritura sin condición ni bloqueo (TOCTOU);
  - operaciones que confían en una bandera del llamador en vez de recibir al actor;
  - errores de permiso fuera del contrato del formulario.
- **Transacciones:** quién la abre, si hay anidadas, qué debería ser atómico hoy o el día que la operación haga más.
- **Oportunidades de simplificación:** solo observadas; por ejemplo, un cambio de estado sin operación con nombre.

### 6. Informe
- Escribirlo en `docs/arquitectura/<caso-en-kebab-case>.md` del proyecto, sin commitear.
- Encabezado: caso de uso, fecha, rama y commit (`git rev-parse --short HEAD`).
- Secciones: «Resumen» (qué caminos hay y cuál se sigue), «Recorrido» (paso 3), «Efectos derivados», «Hallazgos» (paso 5, con severidad: problema real / duda / observación).
- Si existe un informe anterior del mismo caso, agregar al final «Cambios desde <fecha>».

### 7. Cerrar
En el chat, un resumen corto: los caminos, los hallazgos que son problemas reales y dónde quedó el informe. Ofrecer, sin hacerlo:
- registrar los problemas reales como issues (etiqueta `bug`, rama `fix/…`);
- en qué rama commitear el informe.
