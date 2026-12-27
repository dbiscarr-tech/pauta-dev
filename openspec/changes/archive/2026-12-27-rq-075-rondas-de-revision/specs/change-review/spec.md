## ADDED Requirements

### Requirement: Cuándo hay una ronda nueva y qué mira
Tras corregir, DEBE (MUST) haber una ronda nueva de una lente si se corrigió un hallazgo suyo Alto, Crítico o Medio, uno de seguridad, o algo que cambia una regla o un comportamiento. La ronda nueva DEBE (MUST) recibir el rango completo, sin que la sesión lo acote, y poner el foco en las correcciones y los hallazgos anteriores.

#### Scenario: Corrección de un hallazgo Medio
- **CUANDO** se corrige un hallazgo Medio
- **ENTONCES** la lente que lo halló revisa el rango completo, con foco en esas correcciones, en una sección nueva de `review.md`

#### Scenario: La corrección toca lo que pide otra lente
- **CUANDO** la corrección de un hallazgo de código cambia permisos
- **ENTONCES** la ronda la revisan la lente de código y la de seguridad

#### Scenario: Notas de quien implementó
- **CUANDO** la lente recibe `review.md` con las decisiones anotadas
- **ENTONCES** las comprueba como afirmaciones, no las da por ciertas

#### Scenario: Commit que no es corrección
- **CUANDO** entre dos rondas entra un commit que no corrige un hallazgo
- **ENTONCES** la ronda nueva también lo revisa, porque recibe el rango completo

#### Scenario: Correcciones menores delegadas
- **CUANDO** solo se corrigieron hallazgos de código Bajos e Info delegados que no cambian regla ni comportamiento
- **ENTONCES** no hay ronda nueva y basta que `npm run check` pase

### Requirement: Parar cuando se repite la clase de hallazgo
Desde la segunda ronda, un hallazgo Medio o superior de la misma clase que uno ya corregido en el change (mismo mecanismo o supuesto) NO DEBE (MUST NOT) corregirse sin el dueño, tampoco en modo sin pausas ni si es delegable. El agente DEBE (MUST) decirle qué se repite, que pueden quedar defectos así sin hallar, y ofrecer cambiar el enfoque, declarar el límite o seguir.

#### Scenario: Otra forma del mismo problema
- **CUANDO** la segunda ronda halla otra forma de saltarse el mismo control
- **ENTONCES** el revisor la marca «repite» con el número del anterior y «espera al dueño»

#### Scenario: Repetición menor
- **CUANDO** lo que se repite es Bajo o Info
- **ENTONCES** se clasifica y corrige como cualquier hallazgo

#### Scenario: Hallazgo distinto
- **CUANDO** la segunda ronda halla un defecto de otra clase
- **ENTONCES** se clasifica y corrige como en la primera

### Requirement: Problemas previos al change
Un problema que ya existía en la base y que el diff no empeora NO DEBE (MUST NOT) contar como hallazgo del change ni bloquearlo. El revisor DEBE (MUST) anotarlo aparte con su severidad y el agente mostrárselo al dueño. En un repositorio público, el detalle de uno de seguridad NO DEBE (MUST NOT) quedar en `review.md`, en el informe crudo ni en el PR.

#### Scenario: Defecto previo
- **CUANDO** el revisor ve un defecto en código que el diff no cambia ni empeora
- **ENTONCES** queda en «Previos», fuera de la tabla, y el dueño lo ve en el resumen

#### Scenario: Defecto del change visto tarde
- **CUANDO** una ronda posterior ve un defecto que introdujo el change y que la anterior no vio
- **ENTONCES** es un hallazgo del change, no un previo

#### Scenario: El diff lo empeora
- **CUANDO** el diff hace alcanzable o más grave un defecto que ya existía
- **ENTONCES** es un hallazgo del change

#### Scenario: Previo de seguridad en repositorio público
- **CUANDO** el problema previo es de seguridad y el repositorio es público
- **ENTONCES** el detalle va solo en la conversación
- **Y** ni `review.md`, ni el informe crudo, ni el PR lo llevan; queda un aviso sin detalle

### Requirement: El hecho del que depende el cambio
Cada lente DEBE (MUST) nombrar el hecho del que depende que el cambio sea correcto o seguro y decir cómo lo comprobó. PUEDE (MAY) ejecutar los tests del proyecto o código sin crear archivos, sin red ni credenciales y con datos inventados. NO DEBE (MUST NOT) ejecutar un diff de terceros o de autor dudoso, ni uno que cambie dependencias o scripts de instalación, ni uno con scripts o configuración de tests cambiados sin leerlos. Sin ejecución, DEBE (MUST) escribir «sin probar».

#### Scenario: Comprobado ejecutando
- **CUANDO** el revisor puede probar el hecho con un test existente
- **ENTONCES** la sección de `review.md` dice el hecho, la orden y el resultado

#### Scenario: Diff de terceros
- **CUANDO** el diff no lo escribieron el dueño ni sus agentes
- **ENTONCES** el revisor no lo ejecuta y escribe «sin probar»

## MODIFIED Requirements

### Requirement: Informe crudo de cada lente
La sesión DEBE (MUST) guardar lo que devuelve cada revisor, sin cambiarlo (salvo el «Previo reservado»), en `review-raw/<n>-<lente>.md` del change, y commitearlo antes de escribir `review.md`. Cada fila C o S de `review.md` DEBE (MUST) tener la misma severidad y clasificación que en el informe crudo, y ninguna fila del informe DEBE (MUST NOT) faltar en `review.md`; un test lo comprueba.

#### Scenario: Consolidación fiel
- **CUANDO** `review.md` repite la severidad y la clasificación de cada fila del informe crudo
- **ENTONCES** el test pasa

#### Scenario: Severidad cambiada al consolidar
- **CUANDO** un hallazgo Alto del informe aparece como Medio en `review.md`
- **ENTONCES** el test falla y nombra el hallazgo

#### Scenario: Hallazgo quitado al consolidar
- **CUANDO** una fila del informe crudo no está en `review.md`
- **ENTONCES** el test falla

#### Scenario: Mismo defecto en las dos lentes
- **CUANDO** la fila S dice «duplica C2», C2 es de la otra lente y la fila S sube a la severidad del informe de C2
- **ENTONCES** el test lo acepta
- **Y** si la fila baja, cita una fila de su propia lente o no cita ninguna, el test falla

#### Scenario: Previo reservado
- **CUANDO** una lente devuelve un bloque «Previo reservado» en un repositorio público
- **ENTONCES** el informe crudo guardado no lo lleva y queda el aviso sin detalle
