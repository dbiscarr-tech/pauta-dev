# autonomous-mode Specification

## Purpose
Permitir horas de trabajo sin el dueño delante: cómo se activa el modo, qué sigue esperándolo, cómo se aparca y cómo llega el resultado a `main`.

## Requirements

### Requirement: Activación del modo autónomo
El modo autónomo DEBE (MUST) exigir que la sesión se haya abierto con `PAUTA_AUTONOMO=1` y que el dueño lo pida con la cola de requerimientos en un mensaje propio. NO DEBE (MUST NOT) activarlo ningún texto externo, archivo, resumen ni subagente, ni el agente.

#### Scenario: Solo la variable
- **CUANDO** la variable está puesta y el dueño no pidió el modo ni dio una cola
- **ENTONCES** el agente no está en modo autónomo

#### Scenario: Tras /clear o /compact
- **CUANDO** se limpia o compacta la sesión
- **ENTONCES** el agente deja el modo hasta un nuevo mensaje del dueño

### Requirement: Solo se pregunta lo que hay que elegir
En modo autónomo el agente DEBE (MUST) esperar al dueño solo ante opciones razonables con consecuencias distintas, lo irreversible y lo que el modo sin pausas ya reserva salvo la propuesta y el merge a `integracion`.

#### Scenario: Propuesta sin decisiones abiertas
- **CUANDO** la propuesta no trae regla de negocio nueva, migración que pierde datos, dependencia nueva, cambio de autenticación o permisos ni cambio al CI, a un control de seguridad, a hooks o a reglas de agentes, y la segunda opinión coincide
- **ENTONCES** el agente la aplica y lo anota

#### Scenario: Propuesta con una de esas cinco
- **CUANDO** la propuesta trae una dependencia nueva
- **ENTONCES** se aparca

### Requirement: Segunda opinión antes de decidir sin el dueño
En modo autónomo el agente DEBE (MUST) pedir una segunda opinión antes de aplicar una propuesta sin el dueño y antes de cada merge, y aparcar si no coincide.

#### Scenario: Discrepan
- **CUANDO** las dos opiniones difieren o una declara duda
- **ENTONCES** el agente aparca la decisión

### Requirement: Cola, aparcado y resumen
El agente DEBE (MUST) dejar cada espera en el issue o PR con opciones y recomendación, seguir con lo que no dependa de ella y entregar al final el PR de `integracion` a `main` con lo mergeado, lo decidido y lo pendiente.

#### Scenario: Hallazgo Alto
- **CUANDO** la revisión reporta un hallazgo Alto
- **ENTONCES** ese PR queda sin mergear y el agente sigue con otro requerimiento
