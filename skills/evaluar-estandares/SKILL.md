---
name: evaluar-estandares
description: Busca en el catálogo ~/.claude/standards el estándar que corresponde a una necesidad de un change (API, datos, identidad, seguridad, observabilidad, integraciones, interfaz, entrega, infraestructura) y, si no está adoptado, investiga estándares vigentes, aplicaciones modernas y sus librerías, y entrega opciones con una recomendación y el borrador de la entrada del catálogo. No decide ni escribe el catálogo. Usar al escribir la sección «Estándares» de un design.md, o cuando el dueño pregunte qué estándar usar para algo.
argument-hint: '"<necesidad>" (p. ej. "firmar webhooks salientes", "formato de montos")'
---

# /evaluar-estandares

Responde «¿qué estándar usamos para esto?» sin inventar uno propio. El proceso completo (proposal, design, tasks y registro) está en «Proceso en cada funcionalidad» de `~/.claude/standards/README.md`; esta skill es su paso de investigación.

## Reglas
- **Decide el dueño.** La skill da opciones y una recomendación; no adopta nada, no edita el catálogo ni el código.
- **Primero el catálogo.** Si la necesidad ya tiene una entrada adoptada, se cita y se aplica: no se vuelve a investigar.
- **Proporcional.** Un estándar se recomienda para la necesidad que existe hoy; lo que servirá después queda «en evaluación» (ver `~/.claude/standards/README.md`).
- **Referencias recientes:** solo fuentes de los últimos 2 o 3 años (versión vigente del estándar, documentación actual, repositorios con actividad). Cada fuente con su enlace y su fecha.
- **Sin inventar:** lo que no se pudo confirmar en una fuente se marca como duda.

## Pasos

### 1. Precisar la necesidad
- Qué hay que resolver, en qué change o proyecto, y a qué área del catálogo pertenece (los archivos de `~/.claude/standards/`).
- Si es ambigua, preguntar antes de investigar.

### 2. Buscar en el catálogo
Leer `~/.claude/standards/README.md` y el archivo del área.
- **Adoptada:** citar la entrada (`~/.claude/standards/<área>.md`, «<título>»), cuándo se exige y su verificación, y terminar.
- **En evaluación o descartada:** decir su estado y su condición. Si la condición ya se cumple, seguir al paso 3 para reevaluarla; si no, terminar.
- **No está:** seguir al paso 3.

### 3. Investigar, en este orden
1. **Estándares vigentes:** organismos y especificaciones abiertas (IETF, W3C, ISO, OWASP, NIST, OpenAPI Initiative, CNCF y similares), en su versión actual.
2. **Aplicaciones modernas:** cómo lo resuelven SaaS actuales y proyectos de código abierto activos.
3. **Sus librerías:** las que implementan el estándar para el stack de `~/.claude/standards/architecture.md`, con la regla «Dependencias» de `~/.claude/standards/delivery.md` (mantenimiento, licencia, tamaño, alternativa sin ella, compatibilidad con Vercel y Docker).

Revisar también si otra app propia o el kit compartido ya resuelve la necesidad (ver `~/.claude/standards/shared-kit.md`).

### 4. Entregar en el chat
- **Opciones** (2 o 3): estándar, quién lo usa, librería posible, costo de adoptarlo y qué se pierde.
- **Recomendación** y por qué, incluida la opción de no adoptar nada todavía.
- **Borrador de la entrada** con el formato de `~/.claude/standards/README.md` (Estándar y Estado, Cuándo se exige, Descartado, Implementación, Verificación).
- **Fuentes**, con enlace y fecha.

### 5. Después de que el dueño decide
- En el `design.md` del change: la sección «Estándares» cita la decisión; una desviación del catálogo se justifica ahí, y la que vale para todo el proyecto va a su `docs/decisiones.md`.
- Ofrecer abrir un issue en `dbiscarr-tech/pauta-dev` con la etiqueta `estandar` y el borrador de la entrada. La entrada la agrega la sesión de `pauta-dev`, no la de la app.
