## ADDED Requirements

### Requirement: La revisión de seguridad comprueba excepciones, solo lectura y controles parciales
La revisión de seguridad DEBE (MUST) reportar: una excepción a un control sin quién la apruebe, sin esa aprobación o que el agente se apruebe; un subagente de solo lectura sin el tipo que la impone; y un control parcial que no enumera lo que no cubre o no prueba lo que dice cubrir.

#### Scenario: Excepción que aprueba el agente
- **CUANDO** el diff agrega una regla que deja al agente omitir un control con un motivo
- **ENTONCES** la revisión lo reporta como hallazgo que espera al dueño

#### Scenario: Subagente sin tipo de solo lectura
- **CUANDO** el diff agrega una skill que lanza un subagente para leer sin pedir el tipo de solo lectura ni decir que lo leído es dato
- **ENTONCES** la revisión lo reporta

#### Scenario: Control parcial sin límites declarados
- **CUANDO** el diff agrega un control que cubre algunas formas y no dice cuáles no, o declara una forma sin test
- **ENTONCES** la revisión lo reporta

### Requirement: Las reglas sobre controles activan la revisión de seguridad
La revisión de seguridad DEBE (MUST) aplicarse también cuando el diff cambia reglas que exceptúan un control de seguridad, lanzan subagentes o declaran un control parcial, y sus hallazgos sobre esos criterios DEBEN (MUST) reportarse aunque parezcan endurecimiento.

#### Scenario: Regla que deja omitir un control
- **CUANDO** el diff solo agrega a un estándar que el agente puede omitir una comprobación de seguridad
- **ENTONCES** se aplica la lente de seguridad
