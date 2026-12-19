# change-types Specification

## Purpose
Adaptar el método a proyectos que no son una app web (infraestructura y configuración, bibliotecas, contenido, análisis, trámites) con tipos de change que fijan su gate, dónde se prueba y cuánto OpenSpec lleva, dejando claro quién y dónde verifica y qué queda pendiente fuera de DEV.

## Requirements

### Requirement: Tipos de change en la metodología
`global/METODO.md` DEBE (MUST) tener una sección «Change types» que nombre los tipos app web, infraestructura y configuración, biblioteca compartida, metodología o contenido, análisis o decisión y trámite, y remita a `standards/method-change-types.md`, que DEBE (MUST) decir el gate, dónde se prueba y el nivel de OpenSpec de cada uno. Un proyecto sin tipo declarado DEBE (MUST) tratarse como app web, con la «Definición de terminado» actual sin cambios.

#### Scenario: Proyecto sin tipo declarado
- **CUANDO** las reglas de un proyecto (`AGENTS.md` o `CLAUDE.md`) no declaran tipo ni el `proposal.md` de un change declara otro
- **ENTONCES** el change es de tipo app web y rigen los siete puntos de la «Definición de terminado» como están

#### Scenario: Change de otro tipo
- **CUANDO** el `proposal.md` declara el tipo infraestructura y configuración
- **ENTONCES** el gate, el «probado en…» y el nivel de OpenSpec son los de ese tipo en «Change types», y el resto de la «Definición de terminado» no cambia

### Requirement: Puntos que no aplican por tipo
En los tipos análisis o decisión y trámite, el punto 1 de la «Definición de terminado» NO DEBE (MUST NOT) exigirse; los puntos 6 y 7 DEBEN (MUST) cumplirse si hay repositorio y PR, y si no, el change cierra con su evidencia en el issue. El punto 3 en análisis o decisión DEBE (MUST) omitirse solo si el entregable no toca reglas, skills, estándares ni permisos de agentes y el diff no cumple ninguna condición de la revisión de seguridad.

#### Scenario: Análisis que deja un estándar
- **CUANDO** un change de análisis o decisión entrega un documento que pasa a ser una entrada de `standards/`
- **ENTONCES** rige la revisión del punto 3 sin cambios

#### Scenario: Análisis que toca una condición de seguridad
- **CUANDO** un change de análisis o decisión agrega una dependencia o una automatización que lee texto de terceros
- **ENTONCES** rige la revisión del punto 3, con la de seguridad

### Requirement: Quién y dónde verifica
Cada tarea de verificación que no la hace el agente en local DEBE (MUST) indicar quién la hace y dónde (`agent`/`owner` en `DEV`, o `pending PROD`/`pending pilot`). Una verificación del agente en local NO DEBE (MUST NOT) llevar esa marca.

#### Scenario: Prueba que hace el dueño
- **CUANDO** una tarea necesita privilegios o criterio del dueño sobre un DEV compartido
- **ENTONCES** su línea en `tasks.md` lleva `· verifies: owner in DEV` y el agente no la marca hasta tener el resultado del dueño

### Requirement: Lista acumulada de lo que no vale en DEV
El agente DEBE (MUST) anotar en `docs/verificacion.md`, al terminar cada change, lo que no se pudo verificar en DEV, con el change, qué falta y dónde vale. Al verificarse, la fila se marca con su fecha y evidencia en vez de borrarse.

#### Scenario: Verificación que solo vale en producción
- **CUANDO** un change deja una prueba que no vale en DEV
- **ENTONCES** `docs/verificacion.md` tiene una fila «pendiente» con el change y el entorno donde vale, y el `tasks.md` archivado apunta a ella

### Requirement: Ronda de verificación en infraestructura y configuración
En un proyecto de tipo infraestructura y configuración, el agente DEBE (MUST) juntar en `docs/verificacion.md` los pedidos de prueba al dueño de varios changes en una sola ronda, en vez de pedirlos change por change, y proponer una regresión completa por grupo de changes. NO DEBE (MUST NOT) ejecutar acciones en DEV que necesiten privilegios del dueño.

#### Scenario: Varios changes con pruebas del dueño
- **CUANDO** hay tres changes terminados con pruebas `owner in DEV`
- **ENTONCES** el agente presenta una sola lista con los tres y, al volver los resultados, los registra en la evidencia de cada change

### Requirement: Estado bloqueado
`docs/REQUIREMENTS.md` DEBE (MUST) reconocer el estado ⏸ (bloqueado por el dueño o un tercero), con la causa y quién debe desbloquear al inicio de las notas. Un requerimiento ⏸ NO DEBE (MUST NOT) contar como pendiente de implementar.

#### Scenario: Change esperando a un tercero
- **CUANDO** un change no puede avanzar hasta que un tercero responda
- **ENTONCES** su fila pasa a ⏸ con la causa y el responsable, y vuelve a 🔨 al desbloquearse

### Requirement: Plantillas y revisión reconocen el tipo
Las plantillas de `/nuevo-proyecto` DEBEN (MUST) permitir declarar el tipo del proyecto y el estado ⏸, y `/revisar-cambio` DEBE (MUST) revisar el diff con el gate del tipo del change.

#### Scenario: Proyecto nuevo de infraestructura
- **CUANDO** se crea un proyecto con `/nuevo-proyecto` y se elige infraestructura y configuración
- **ENTONCES** su `AGENTS.md` declara el tipo y su `docs/REQUIREMENTS.md` incluye ⏸ en los estados
