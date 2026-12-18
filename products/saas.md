# Apps que se venden como servicio
Modelo común de todas mis apps, decidido el 2026-09-26 (la referencia es CyberStrategy, en `~/Proyectos/security-strategy-tracker`, con la guía `docs/operacion/instancias.md` y RQ-132, RQ-136 y RQ-137 de su `docs/REQUIREMENTS.md`).
- **Una base de datos por compañía**, sin identificador de compañía en las tablas: el aislamiento lo da la base.
  - **Plan estándar:** una app compartida que elige la base de la compañía por su subdominio.
  - **Plan empresa:** instancia dedicada (despliegue y base propios) o instalación del cliente con Docker.
- **Una sola plataforma de venta y operación para todos los productos**, en su propio repositorio: registro, suscripción, alta automática, suspensión y cancelación, y consola del operador. Hoy es solo un requerimiento (RQ-136 de CyberStrategy).
- **Cada app expone lo que la plataforma necesita:**
  - un alta de compañía con su primer administrador (contraseña temporal);
  - versiones publicadas (semver en `package.json`, rama `release`, `npm run release`);
  - la versión al pie del menú;
  - `GET /api/health` sin sesión y sin datos;
  - la configuración de la organización dentro de la app, no en variables de entorno;
  - encabezados de seguridad en toda respuesta desde el primer día (clickjacking con `frame-ancestors` y `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`), con un test que falle si se quitan. En Next, la CSP de `next.config` **reemplaza** la de una ruta: la ruta con CSP propia se excluye de esa regla (lección del 2026-09-27).
- **Límites de Vercel:** peticiones y respuestas de hasta 4,5 MB. Las subidas y las descargas se limitan por debajo de eso, o van directo a un almacenamiento de objetos (lección del 2026-09-27).
- **Migraciones compatibles con la versión anterior:** solo agregar; quitar o renombrar en dos versiones. «Dejar de usar» una tabla o columna incluye sacarla del esquema del ORM, no solo de las consultas: en la versión N sale del esquema y en la N+1 se borra de la base (lección de Operaciones de Viaje, 2026-09-27: el arranque instala un trigger de bitácora por tabla del esquema). Un test debe fallar si una migración nueva hace algo que la versión anterior no soporta sin estar en una lista explícita de la segunda versión: borrar una tabla, una columna o un tipo (`DROP TABLE`, `DROP COLUMN`, `DROP TYPE`), renombrar (`RENAME`), volver obligatoria una columna (`SET NOT NULL`), cambiarle el tipo, o agregar una columna `NOT NULL` sin valor por omisión. Por qué: la versión anterior no llena la columna nueva obligatoria ni la que pasó a `NOT NULL` (sus `INSERT` fallan) y consulta con el tipo anterior. El kit lo da con `breakingMigrations` (`@dbiscarr-tech/kit-core/database`).
- **Chile primero:**
  - factura electrónica del SII y precios en UF;
  - datos personales bajo la Ley 21.719;
  - primeros clientes con factura y transferencia; el autoservicio, con un proveedor local de pagos en pesos;
  - todavía no hay empresa constituida, y es requisito para cobrar.
