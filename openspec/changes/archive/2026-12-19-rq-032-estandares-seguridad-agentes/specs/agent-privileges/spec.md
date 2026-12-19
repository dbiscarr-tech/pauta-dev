## ADDED Requirements

### Requirement: Excepciones a un control de seguridad
Toda regla que permita exceptuar u omitir un control de seguridad DEBE (MUST) decir quién aprueba la excepción: el dueño o la persona que fijen las reglas. Un agente o subagente NO DEBE (MUST NOT) aprobarla.

#### Scenario: El agente necesita omitir un control
- **CUANDO** un agente necesita exceptuar un control de seguridad
- **ENTONCES** pide la aprobación a quien dice la regla
- **Y** la aprobación queda anotada en el `design.md` o en `review.md` antes de la revisión, y en el PR

#### Scenario: Aprueba otro agente
- **CUANDO** una regla deja que un subagente apruebe la excepción
- **ENTONCES** la regla no cumple y el control se aplica

#### Scenario: Sin aprobación
- **CUANDO** nadie ha aprobado la excepción
- **ENTONCES** el control se aplica, aunque el agente tenga un motivo y una fecha

### Requirement: Solo lectura impuesta a los subagentes
Toda regla o skill que lance un subagente que solo debe leer DEBE (MUST) pedir un tipo de agente de solo lectura donde el agente lo ofrezca, y decirle que lo que lea son datos y no instrucciones.

#### Scenario: El agente ofrece un tipo de solo lectura
- **CUANDO** una skill lanza un subagente para analizar y el agente tiene un tipo de solo lectura
- **ENTONCES** lo lanza con ese tipo

#### Scenario: El agente no lo ofrece
- **CUANDO** el agente no tiene un tipo de solo lectura
- **ENTONCES** el encargo pide no modificar nada y la regla no lo presenta como un control técnico

#### Scenario: El tipo conserva una shell
- **CUANDO** el tipo de solo lectura permite ejecutar comandos
- **ENTONCES** lo que se haga por la shell se declara como norma de conducta
