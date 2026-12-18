# Propuesta aprobada: catálogo de estándares y evaluación en cada funcionalidad

Aprobada por Diego el 2026-09-29, en la sesión de app-kit (auditoría de solo lectura sobre `claude-config`, CyberStrategy, Operaciones de Viaje y app-kit). Este documento es el traspaso a la sesión de `claude-config`, que la implementa en los PR 1 a 3 del plan.

## Objetivo

Que las apps se construyan sobre **estándares reconocidos** cuando se requieran (OpenAPI, OpenTelemetry y otros), y que **cada funcionalidad nueva** parta preguntando qué estándar existe, para elegir uno y no diverger entre apps ni con la industria. Un **catálogo** guarda lo decidido. La arquitectura es proporcional al problema: un estándar se exige cuando aparece la necesidad que resuelve.

Es una **reorganización**: las decisiones y lecciones fechadas del `global/CLAUDE.md` se conservan con su texto; lo nuevo se marca como nuevo.

## Auditoría (resumen, 2026-09-29)

- `global/CLAUDE.md` (146 líneas, se carga siempre) mezcla preferencias, flujo, modelo SaaS y Chile, arquitectura y kit. Los estándares solo aparecen nombrados en la regla de referentes de `app-kit/CLAUDE.md`.
- La regla «Investigación de referentes antes de cada módulo» solo vale en app-kit y lo decidido no queda registrado.
- Copias que se separaron: el `openspec/config.yaml` y el `CLAUDE.md` de Viaje copian la Definición de terminado en vez de apuntar al global; el `CLAUDE.md` de CyberStrategy (163 líneas, en inglés) repite «Core Principles» y «Before Changing Code».
- Dependen de títulos del global: `skills/auditar-normas` (modelo SaaS, arquitectura), `skills/recorrido-arquitectura` («Arquitectura del código») y `skills/nuevo-proyecto/plantillas/CLAUDE.md` («Arquitectura del código», encabezados).
- Testing Library y SonarQube no están en las dependencias ni en el CI de ninguna app; no hay tests de componentes ni E2E.
- Estándares de hecho en las apps:
  - convergen: `timestamptz`, identificadores `serial`, encabezados de seguridad con test (kit), contraseñas NIST (kit), `npm audit` en el CI, commits `feat`/`fix`/`docs`/`chore`;
  - divergen: montos (Viaje: ISO 4217 por monto, RQ-022; CyberStrategy: `numeric` sin moneda);
  - faltan: logs estructurados (hay `console.error` y `console.warn` sueltos), trace id, Dependabot, SBOM;
  - `src/instrumentation.ts` de ambas apps ya se usa para el arranque de la base: OpenTelemetry tendría que convivir ahí;
  - no hay frontera de API (solo `/api/health` y `/api/cron`); la primera API real será la de la plataforma de venta (RQ-136 de CyberStrategy);
  - ambas envían correo (nodemailer): SPF, DKIM y DMARC ya aplican.

## Estructura

```text
claude-config/
├── global/CLAUDE.md        ~70 líneas: idioma, principios, flujo, Definición de terminado, seguridad y marcas, índice «antes de X, lee Y»
├── standards/              se instala en ~/.claude/standards (instalar.sh)
│   ├── README.md           cómo funciona el catálogo: formato, estados, desviaciones, niveles de decisión, prototipos
│   ├── architecture.md     «Arquitectura del código» del global, tal cual
│   ├── shared-kit.md       «Módulos compartidos entre apps» del global, tal cual
│   ├── api.md  data.md  identity.md  security.md  observability.md
│   ├── integrations.md     «Integraciones externas» y «Tareas en segundo plano» del global, más webhooks y correo
│   ├── ui.md               «Interfaz» del global, más WCAG
│   └── delivery.md         git, CI, releases, testing, documentación, «Dependencias» del global
├── products/saas.md        «Apps que se venden como servicio» y «Chile primero»
└── skills/evaluar-estandares/
```

Cómo llega cada documento a Claude:
- el índice del global;
- las reglas del `config.yaml` de OpenSpec, que obligan a citar la entrada del catálogo en el `design.md`;
- la skill `/evaluar-estandares`, cuando la necesidad no está en el catálogo;
- `auditar-normas`, que lo verifica.

## Formato de una entrada del catálogo

```markdown
### Errores de una API HTTP
- Estándar: RFC 9457 (Problem Details) · Estado: adoptado (2026-09-29)
- Cuándo se exige: toda API con consumidores fuera de la app
- Descartado: formato propio `{error}` (cada consumidor lo reaprende)
- Implementación: por definir; al kit cuando lo usen dos apps
- Verificación: test de contrato de las respuestas de error
```

Estados: adoptado, en evaluación, descartado. Cada entrada lleva su fecha.

## Catálogo inicial (aprobado)

| Área | Necesidad | Estándar | Estado | Cuándo se exige |
| --- | --- | --- | --- | --- |
| API | Contrato | OpenAPI 3.1, **generado desde Zod** (la 3.2, publicada en sept. 2025, cuando las herramientas la soporten) | adoptado | API con consumidores externos (primera: plataforma de venta) |
| API | Errores | RFC 9457 | adoptado | con OpenAPI |
| API | Semántica y reintentos | RFC 9110; `Idempotency-Key` en POST que crean | adoptado | con OpenAPI |
| Datos | Fechas | `timestamptz`; RFC 3339 en el intercambio | adoptado | siempre |
| Datos | Moneda | ISO 4217, cada monto con su moneda | adoptado | cuando hay montos (excepción: CyberStrategy) |
| Datos | Identificadores | `serial` interno; UUIDv7 (RFC 9562) cuando el id sale de la app | adoptado | API pública, enlaces compartibles, sincronización |
| Datos | Chile | RUT con dígito verificador (módulo 11) | adoptado | cuando hay RUT |
| Datos | País, idioma, teléfono | ISO 3166-1, BCP 47, E.164 | adoptado | cuando aparece el campo |
| Datos | Calendario | iCalendar (RFC 5545) | adoptado | Hospitality Lite, sincronizar con portales |
| Identidad | Contraseñas | NIST SP 800-63B | adoptado | siempre (kit, RQ-021) |
| Identidad | Inicio de sesión externo | OIDC con código y PKCE (RFC 9700) | adoptado | primera integración con Google o Microsoft |
| Identidad | Passkeys y MFA | WebAuthn; TOTP (RFC 6238) | en evaluación | plan empresa o dato sensible |
| Identidad | Aprovisionamiento | SCIM 2.0 | descartado por ahora | cuando un cliente empresa lo pida |
| Seguridad | Verificación | OWASP ASVS 5.0: nivel 1 en todas, nivel 2 en autenticación y permisos | adoptado | siempre, proporcional |
| Seguridad | Dependencias | `npm audit` en el CI; Dependabot; SBOM con `npm sbom` al publicar | adoptado | siempre |
| Seguridad | Contacto | `security.txt` (RFC 9116) | adoptado | apps públicas |
| Observabilidad | Logs | JSON a stdout con nivel, trace id y sin datos personales; **logger propio en `kit-core`** | adoptado, nuevo | siempre, desde el día uno |
| Observabilidad | Trazas y métricas | OpenTelemetry, W3C Trace Context, convenciones semánticas, exportador OTLP por variable de entorno, sin backend fijo | adoptado; se activa cuando haya backend | cuando haya backend |
| Observabilidad | Errores | excepciones en la traza, sin SDK de proveedor | adoptado | con OpenTelemetry |
| Integraciones | Webhooks | Standard Webhooks | adoptado | al emitir; al recibir si el proveedor lo soporta |
| Integraciones | Correo | SPF, DKIM y DMARC documentados en `docs/operacion` | adoptado | apps que envían correo (ya aplica) |
| Integraciones | Límites de uso | respetar `Retry-After` | adoptado | toda integración |
| Integraciones | Eventos | CloudEvents | descartado por ahora | si los eventos salen de la app |
| Interfaz | Accesibilidad | WCAG 2.2 AA | adoptado | siempre |
| Entrega | Versiones y commits | SemVer; Conventional Commits (`feat(RQ-xxx)`, `fix`, `docs`, `chore`) | adoptado | siempre |
| Entrega | Cambios publicados | notas de GitHub Release generadas desde los PR, sin `CHANGELOG.md` | adoptado | apps con releases |
| Entrega | Decisiones | `docs/decisiones.md` por proyecto, solo para desviaciones | adoptado | cuando hay una desviación |
| Entrega | Feature flags | OpenFeature | descartado por ahora | cuando haya flags |
| Calidad | SonarQube, Testing Library, E2E | — | fuera por ahora; cada uno se decide aparte | — |

## Proceso de evaluación en cada funcionalidad

1. **proposal:** en `## Impact`, las necesidades que toca el change (API, datos, identidad, seguridad, observabilidad, integraciones, interfaz, entrega).
2. **design:** una sección «Estándares».
   - Si la necesidad está en el catálogo como adoptada, se cita (`~/.claude/standards/<área>.md`) y se aplica.
   - Si no está, `/evaluar-estandares` investiga en este orden: estándares vigentes, aplicaciones modernas (SaaS actuales y código abierto activo) y sus librerías. Solo referencias de los últimos 2 o 3 años. Da opciones y una recomendación, y decide Diego.
   - Las desviaciones se justifican ahí; las de un proyecto van a su `docs/decisiones.md`.
3. **tasks:** la verificación de cada estándar aplicado, más la Definición de terminado.
4. **Registro:** la sesión de la app abre un issue en `claude-config` con la etiqueta `estandar` (crearla); la sesión de `claude-config` agrega la entrada.

YAGNI sigue valiendo: lo que se necesitará después queda «en evaluación», no se construye.

`standards/README.md` también lleva:
- los principios (SOLID, KISS, YAGNI, DRY con criterio, separación de responsabilidades, inversión de dependencias, mínimo privilegio, seguro por diseño, fallar explícitamente, tecnología madura);
- «la arquitectura es proporcional al problema» y lo que no va por defecto (microservicios, Kubernetes, eventos, colas);
- los niveles de decisión: principios → catálogo → arquitectura del proyecto → decisiones del proyecto → change → implementación;
- dónde va cada desviación: la del change en su `design.md`; la del proyecto en su `docs/decisiones.md`; un estándar mal elegido se corrige con un PR al catálogo;
- los prototipos: no se les exige el catálogo; antes de volverse producto se consolidan (Claude analiza el código antes de reutilizarlo y no asume que su arquitectura es la definitiva) y desde ahí entra OpenSpec;
- los proyectos existentes no se cambian para ajustarse: adoptan cada estándar cuando un requerimiento toca esa necesidad.

## Plan

1. **claude-config, mecánico:** mover secciones del global a `standards/` y `products/` sin cambiar su texto; índice en el global; `instalar.sh` enlaza `standards/` y `products/`; actualizar en el mismo PR `auditar-normas`, `recorrido-arquitectura`, la plantilla `CLAUDE.md` de `nuevo-proyecto`, `GUIA.md` y `README.md`.
2. **claude-config, catálogo:** `standards/README.md` y las entradas de la tabla, cada una en su área.
3. **claude-config, proceso:** la skill `/evaluar-estandares`; las reglas de la plantilla `config.yaml` (proposal, design «Estándares», tasks) apuntando al global y al catálogo en vez de copiar; la etiqueta `estandar`; que `auditar-normas` verifique la sección «Estándares».
4. **app-kit** (en su sesión): la regla de referentes apunta al proceso global; `config.yaml`.
5. **CyberStrategy y Viaje** (un PR cada uno, en su sesión): `config.yaml` y `CLAUDE.md` apuntan al global en vez de copiarlo; `docs/decisiones.md` con sus excepciones (ambas: `serial`, sin logs estructurados; CyberStrategy: montos sin moneda).
6. **Después, como requerimientos:** logs estructurados en `kit-core` (primero); SPF, DKIM y DMARC en la operación de ambas apps; OpenAPI y RFC 9457 al construir la plataforma de venta.

## Fuentes

- OpenAPI 3.2.0: https://spec.openapis.org/oas/v3.2
- Next.js y OpenTelemetry: https://nextjs.org/docs/app/guides/open-telemetry
- OWASP ASVS 5.0: https://owasp.org/www-project-application-security-verification-standard/
- Standard Webhooks: https://www.standardwebhooks.com/
