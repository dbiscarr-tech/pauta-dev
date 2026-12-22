# Catálogo de estándares

Qué estándar reconocido usan mis apps para cada necesidad, desde cuándo y cuándo se exige. Sirve para elegir uno y no diverger entre apps ni con la industria. Se instala en `~/.claude/standards/` y el índice «Antes de X, lee Y» de las reglas globales del agente dice qué archivo leer.

## Áreas

| Archivo | Qué cubre |
| --- | --- |
| `architecture.md` | Arquitectura del código: stack, capas, módulos, dominio |
| `api.md` | Contrato, errores y semántica de una API HTTP |
| `data.md` | Fechas, moneda, identificadores y formatos de datos |
| `identity.md` | Contraseñas, inicio de sesión externo, MFA, aprovisionamiento |
| `security.md` | Verificación de seguridad, dependencias, contacto, agentes de código |
| `observability.md` | Logs, trazas, métricas y errores |
| `integrations.md` | Integraciones externas, tareas en segundo plano, webhooks, correo, reglas y skills para agentes de código |
| `ui.md` | Interfaz y accesibilidad |
| `infrastructure.md` | Infraestructura: imágenes de contenedor |
| `delivery.md` | Versiones, commits, releases, publicación de paquetes, decisiones, calidad y dependencias |
| `shared-kit.md` | Módulos compartidos entre apps (el kit compartido) |

Los archivos `method-*.md` de esta carpeta no son entradas del catálogo: son anexos del método, que sus reglas mandan leer cuando aplica.

El modelo de las apps que se venden como servicio está aparte, en `~/.claude/products/saas.md`.

## Formato de una entrada

```markdown
### Errores de una API HTTP
- Estándar: RFC 9457 (Problem Details) · Estado: adoptado (2026-09-29)
- Cuándo se exige: toda API con consumidores fuera de la app
- Descartado: formato propio `{error}` (cada consumidor lo reaprende)
- Implementación: por definir; en el kit (`shared-kit.md`)
- Verificación: test de contrato de las respuestas de error
```

- **Estados:** adoptado, en evaluación, descartado. Cada entrada lleva la fecha de su estado.
- **En evaluación** o **descartado por ahora** no se construye: queda anotado para cuando aparezca la necesidad (YAGNI).
- **Cuándo se exige** es la condición que activa el estándar. Un estándar no se exige antes de que aparezca la necesidad que resuelve.

## Proceso en cada funcionalidad
Cada change de OpenSpec parte preguntando qué estándar existe para lo que toca. Las reglas del `openspec/config.yaml` de cada proyecto apuntan aquí.
1. **proposal:** en `## Impact`, las necesidades que toca el change (API, datos, identidad, seguridad, observabilidad, integraciones, interfaz, entrega).
2. **design:** una sección «Estándares».
   - Si la necesidad está en el catálogo como adoptada, se cita (`~/.claude/standards/<área>.md`) y se aplica.
   - Si no está, `/evaluar-estandares` investiga en este orden: estándares vigentes, aplicaciones modernas (SaaS actuales y código abierto activo) y sus librerías. Solo referencias de los últimos 2 o 3 años. Da opciones y una recomendación, y decide el dueño.
   - Las desviaciones se justifican ahí; las de un proyecto van a su `docs/decisiones.md`.
3. **tasks:** la verificación de cada estándar aplicado (la «Verificación» de su entrada), más la Definición de terminado.
4. **Registro:** la sesión de la app abre un issue en `dbiscarr-tech/pauta-dev` con la etiqueta `estandar` y el borrador de la entrada; la sesión de `pauta-dev` agrega la entrada en un PR con `Closes #N`.

## Principios
- **SOLID, KISS y YAGNI** con pragmatismo (ver «Principles» en las reglas globales del agente).
- **DRY con criterio:** una regla vive en un solo lugar; dos códigos parecidos que cambian por razones distintas no se unen.
- **Separación de responsabilidades** e **inversión de dependencias:** las capas de `architecture.md`, con puertos solo para integraciones.
- **Mínimo privilegio** y **seguro por diseño:** cada rol, credencial e integración con solo lo que necesita, desde el primer día.
- **Fallar explícitamente:** un error se traduce y se informa, no se traga.
- **Tecnología madura:** ver «Dependencias» en `delivery.md`.

## La arquitectura es proporcional al problema
Un monolito modular sobre PostgreSQL alcanza para mis apps. No van por defecto: microservicios, Kubernetes, arquitectura de eventos ni colas externas. Cada uno entra solo con una necesidad medida y una entrada en este catálogo.

## Niveles de decisión
De lo más general a lo más concreto; cada nivel respeta los de arriba:
1. principios (este archivo y las reglas globales del agente);
2. catálogo (estos archivos);
3. arquitectura del proyecto (en sus reglas, `AGENTS.md` o `CLAUDE.md`);
4. decisiones del proyecto (su `docs/decisiones.md`);
5. change de OpenSpec (su `design.md`);
6. implementación.

## Desviaciones
- **De un change:** se justifica en su `design.md`.
- **De un proyecto** (vale para todo el proyecto): en su `docs/decisiones.md`, con fecha y motivo.
- **Un estándar mal elegido:** se corrige con un PR a este catálogo, no con excepciones en cada proyecto.

## Prototipos
A un prototipo no se le exige el catálogo. Antes de volverse producto se consolida: el agente analiza su código antes de reutilizarlo y no asume que su arquitectura es la definitiva. Desde ahí entra OpenSpec y rige el catálogo.

Una **prueba de concepto** es un prototipo que responde «¿se puede?» y además queda fuera del flujo completo, con los límites de «Proof of concept» de las reglas del método (`method-proof-of-concept.md`). Si la idea sigue, el requerimiento va en una rama `feat/`: el código que se reutilice se analiza primero y entra en commits nuevos, con tests y revisión, nunca por merge, rebase ni cherry-pick. La rama `poc/` no se mergea ni se renombra.

## Proyectos existentes
No se cambian para ajustarse al catálogo: adoptan cada estándar cuando un requerimiento toca esa necesidad. Mientras tanto, sus excepciones quedan en su `docs/decisiones.md`.
