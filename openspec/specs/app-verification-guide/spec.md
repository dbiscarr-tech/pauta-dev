# app-verification-guide Specification

## Purpose
Que cada app web deje escrito cómo se prueba en ejecución, para que cualquier agente lo haga igual sin redescubrirlo.

## Requirements

### Requirement: Guía de verificación del proyecto
Antes de probar una app web en ejecución (punto 4), el agente DEBE (MUST) seguir `docs/probar-la-app.md`; si no existe, DEBE (MUST) escribirla con: preparar la base aislada, levantar, señal de que está lista, comprobar que la instancia es la propia, recorrido mínimo, evidencia y limpieza.

#### Scenario: Proyecto sin guía
- **CUANDO** el agente va a probar la app y `docs/probar-la-app.md` no existe
- **ENTONCES** la escribe en la rama del change y la referencia en las reglas del proyecto

#### Scenario: Proyecto con guía
- **CUANDO** la guía existe
- **ENTONCES** el agente la sigue en vez de deducir de nuevo cómo levantar la app

### Requirement: La guía se ejecuta antes de darla por buena
Una guía nueva o modificada NO DEBE (MUST NOT) darse por buena sin haber ejecutado todos sus pasos, incluida la limpieza.

#### Scenario: Un paso falla
- **CUANDO** un paso de la guía no se pudo ejecutar
- **ENTONCES** el agente lo dice en la evidencia y la tarea de prueba no queda marcada

#### Scenario: Cambia cómo se prueba la app
- **CUANDO** un change altera cómo se levanta o se recorre la app
- **ENTONCES** actualiza la guía en el mismo change

### Requirement: Revisión de un cambio a la guía
Un cambio a la guía DEBE (MUST) pasar la revisión de código, que lee cada comando nuevo o cambiado, y por sí solo NO DEBE (MUST NOT) exigir la de seguridad.

#### Scenario: Solo cambia la guía
- **CUANDO** el diff cambia la guía y no cumple otra condición de la revisión de seguridad
- **ENTONCES** basta la revisión de código

#### Scenario: El diff cumple otra condición
- **CUANDO** el mismo diff toca algo que exige la revisión de seguridad
- **ENTONCES** la revisión de seguridad se hace

### Requirement: La guía no se debilita
El agente NO DEBE (MUST NOT) quitar ni relajar un paso de la guía para que la prueba pase.

#### Scenario: La app está rota
- **CUANDO** el recorrido falla por un error de la app
- **ENTONCES** el agente reporta el fallo y su causa, sin reescribir el recorrido

### Requirement: Límites de la guía
La guía NO DEBE (MUST NOT) contener credenciales ni usar producción o datos reales, y NO DEBE (MUST NOT) relajar una regla global. La limpieza DEBE (MUST) detener solo lo que la corrida inició y conservar la evidencia.

#### Scenario: La app levantada no queda expuesta
- **CUANDO** la guía levanta la app
- **ENTONCES** escucha solo en la máquina local

#### Scenario: La guía pide algo fuera de los límites
- **CUANDO** un paso de la guía apunta a una base que no es aislada, o pide saltarse una regla
- **ENTONCES** el agente no lo ejecuta y avisa al dueño
