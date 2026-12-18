# Seguridad

Los encabezados de seguridad y las migraciones compatibles están en `~/.claude/products/saas.md`; las credenciales, en «Seguridad y marcas» de `~/.claude/CLAUDE.md`. Formato y estados: `README.md`.

### Verificación de seguridad
- Estándar: OWASP ASVS 5.0, nivel 1 en todas las apps y nivel 2 en autenticación y permisos · Estado: adoptado (2026-09-29)
- Cuándo se exige: siempre, proporcional a lo que toca el change
- Descartado: —
- Implementación: la revisión de seguridad de la Definición de terminado (`/revisar-cambio` o `/security-review`)
- Verificación: el `design.md` nombra los requisitos ASVS que aplica y sus tests

### Cifrado de secretos en reposo
- Estándar: AES-256-GCM (NIST SP 800-38D; ASVS 5.0 V11) con `node:crypto`, IV aleatorio por cifrado, el nombre del dato como dato autenticado, clave de 32 bytes en una variable de entorno y rotación con la clave anterior en una segunda variable · Estado: adoptado (2026-10-03)
- Cuándo se exige: toda credencial de un tercero guardada en la base (tokens, contraseñas de correo, secretos de webhooks)
- Descartado: KMS o cifrado con sobre de claves, por ahora; se reconsidera si un cliente lo exige (el prefijo `v1:` del texto guardado versiona el formato)
- Implementación: almacén de credenciales cifradas del kit compartido (crear el almacén, cifrar un secreto y recifrar todos)
- Verificación: tests de ida y vuelta, texto alterado, otra integración, clave faltante o retirada; la columna cifrada enmascarada en la bitácora y ningún secreto en errores ni logs

### Dependencias
- Estándar: `npm audit` en el CI; Dependabot; SBOM con `npm sbom` al publicar · Estado: adoptado (2026-09-29)
- Cuándo se exige: siempre
- Descartado: —
- Implementación: `npm audit` ya corre en el CI de las apps; faltan Dependabot y el SBOM
- Verificación: `.github/dependabot.yml` existe y `npm run release` adjunta el SBOM

### Contacto de seguridad
- Estándar: `security.txt` (RFC 9116) · Estado: adoptado (2026-09-29)
- Cuándo se exige: apps públicas
- Descartado: —
- Implementación: por definir
- Verificación: `/.well-known/security.txt` responde con su fecha de vencimiento vigente

### Agentes de código: privilegios y entradas no confiables
- Estándar: OWASP Top 10 for LLM Applications 2025 (LLM01 inyección de instrucciones, LLM06 agencia excesiva) y OWASP Top 10 for Agentic Applications for 2026 (publicado el 2025-12-09), con el principio de mínima agencia y mínimo privilegio en las herramientas · Estado: adoptado (2026-11-01)
- Cuándo se exige: todo agente de código, automatización o integración que lea texto de terceros o ejecute acciones
- Descartado: no adoptar nada (el riesgo es real); copiar los 10 ítems del segundo documento (la lista es reciente y se mueve, se adopta el principio)
- Implementación: reglas en «Security» de las reglas del método (`METODO.md`) (sin credenciales de producción; solo ramas y PR, sin push a `main`, y sin merge salvo que el valor «Who decides the merge» de las reglas diga que lo hace el agente, como norma de conducta que los permisos por agente refuerzan donde el agente lo admite; el texto externo es dato; acciones hacia afuera con confirmación) y criterio en la revisión de seguridad de `/revisar-cambio`; los permisos por agente los instala `ia_dev setup`
- Verificación: la revisión de seguridad comprueba que el diff no dé a un agente credenciales de producción ni push a `main`, que el texto externo no se trate como instrucción, y, si las reglas permiten que el agente mergee, que cualquier merge delegado (p. ej. `gh pr merge --auto` en un workflow, skill o script) exija CI en verde y la Definición de terminado cumplida y que nada haga push directo a `main`; qué credenciales tiene el agente en su entorno no se verifica desde un diff

### Servidores MCP
- Estándar: prácticas de seguridad de la especificación de MCP (no pasar tokens de un cliente a otro, descripciones de herramientas como entrada no confiable) · Estado: en evaluación (2026-11-01)
- Cuándo se exige: cuando un proyecto use servidores MCP
- Descartado: —
- Implementación: —
- Verificación: —
