## ADDED Requirements

### Requirement: Sustitución dudosa en Claude Code
El hook DEBE (MUST) pedir confirmación cuando no puede saber con certeza dónde termina una sustitución de comandos o qué parte de una agrupación se ejecuta. NO DEBE (MUST NOT) quitar por ello una negación ni cambiar la lectura del resto de la línea.

#### Scenario: Dos subshells que parecen aritmética
- **CUANDO** una línea abre `((` o `$((` y el paréntesis interior se cierra antes del final
- **ENTONCES** el hook pide confirmación

#### Scenario: Dentro de comillas invertidas
- **CUANDO** hay otra comilla invertida escapada, o un comentario que contiene una comilla invertida
- **ENTONCES** el hook pide confirmación

#### Scenario: Un `)` que puede no cerrar la sustitución
- **CUANDO** dentro de `$( )`, `<( )` o `>( )` hay un `case`, o un paréntesis sin comillas dentro de `${…}`
- **ENTONCES** el hook pide confirmación

#### Scenario: Sustitución corriente
- **CUANDO** una línea usa `$( )`, comillas invertidas, `${…}` o aritmética sin esas formas
- **ENTONCES** el hook decide igual que sin esta regla

#### Scenario: Una negación se mantiene
- **CUANDO** una línea dudosa contiene además una orden negada
- **ENTONCES** el hook la niega
