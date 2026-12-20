## Contexto

Comprobado el 2026-12-20 en los repositorios oficiales y con la API de GitHub:

- Gitleaks (MIT): última versión v8.30.1 (2026-03-21). Su README lo declara completo: solo parches de seguridad; su autor pasó a Betterleaks.
- Betterleaks (MIT): v2.0.3 (2026-12-16), activo; publica binarios, `checksums.txt` y su firma. La rama 2 es reciente.
- TruffleHog (AGPL-3.0): v3.100.2 (2026-12-17), activo.
- El escaneo de GitHub está activo en este repositorio (público). En repositorios privados es de pago (GitHub Secret Protection, anunciado a US$19 por persona activa al mes).

## Decisiones

- **Herramienta: Betterleaks.** Gitleaks es más probado, pero no sumará formatos nuevos; TruffleHog trae una licencia más restrictiva y su fuerte (verificar secretos contra el proveedor) envía las credenciales afuera; GitHub no cubre gratis las apps privadas.
- **Binario por versión y SHA-256 escritos en el workflow**, sin acción de terceros. La suma va en el repositorio, no se baja junto al binario.
- **Todo el historial** (`fetch-depth: 0`): un secreto borrado en un commit posterior sigue expuesto.
- **Salida censurada**: el log de un repositorio público lo lee cualquiera.
- **Paso dentro del job `check`**, que corre aunque `check` falle; sin workflow nuevo.
- **Excepciones** en el archivo de configuración de la herramienta, según «Excepciones a un control de seguridad»: las aprueba el dueño. Un secreto real se revoca; borrarlo no basta.
- **La prueba con un secreto falso se hace en un repositorio desechable**, no en el historial público.

## Estándares

- Seguridad: entrada nueva «Secretos en el repositorio» (este change); «Excepciones a un control de seguridad» y «Controles de seguridad parciales» (adoptadas).
- Entrega: «Dependencias» de `standards/delivery.md` para la versión fijada.

## Arquitectura

No aplica: no hay código de la aplicación nuevo, solo CI y contenido.

## Riesgos y límites

- El escaneo ocurre después del push: el secreto ya salió y hay que revocarlo. No hay hook local (fuera de alcance).
- Detecta por patrones: no garantiza encontrar contraseñas genéricas ni formatos desconocidos.
- Dependabot no actualiza un binario bajado así: subir la versión es manual.
- La sintaxis de la v2 (comando, censura, configuración) no está confirmada: es la primera tarea. Si no cumple lo anterior, se vuelve al dueño antes de seguir.
