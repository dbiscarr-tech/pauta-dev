## ADDED Requirements

### Requirement: Sustitución dudosa en Claude Code
El hook DEBE (MUST) pedir confirmación cuando no puede saber con certeza dónde termina una sustitución de comandos o qué parte de una agrupación se ejecuta. NO DEBE (MUST NOT) quitar por ello una negación ni cambiar la lectura del resto de la línea.

#### Scenario: Dos subshells que parecen aritmética
- **CUANDO** una línea abre `((` o `$((` y el paréntesis interior se cierra antes del final, o dentro hay comillas o `\`
- **ENTONCES** el hook pide confirmación

#### Scenario: Dentro de comillas invertidas
- **CUANDO** hay otra comilla invertida escapada fuera de comillas simples, un `\$(` entre comillas dobles, un comentario o un texto entre comillas simples con una comilla invertida, o una comilla simple sin cerrar
- **ENTONCES** el hook pide confirmación

#### Scenario: Un `)` que puede no cerrar la sustitución
- **CUANDO** dentro de `$( )`, `<( )` o `>( )` hay un `case` al comienzo de una orden (o tras `time`, `function`, `repeat`, `nocorrect` o como `{case`), o un paréntesis sin comillas dentro de `${…}`
- **ENTONCES** el hook pide confirmación

#### Scenario: `${…}` que el hook puede leer como texto
- **CUANDO** un `#` dentro de `${…}` o `[…]` se leería como comentario, o hay comillas dobles anidadas en `"${…}"` en una línea con `'`, `#`, `(` o `<<`
- **ENTONCES** el hook pide confirmación

#### Scenario: Sustitución corriente
- **CUANDO** una línea usa `$( )`, comillas invertidas, `${…}` o aritmética sin esas formas
- **ENTONCES** el hook decide igual que sin esta regla

#### Scenario: Una negación se mantiene
- **CUANDO** una línea dudosa contiene además una orden negada
- **ENTONCES** el hook la niega
