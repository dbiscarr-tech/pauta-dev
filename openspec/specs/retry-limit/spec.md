# retry-limit Specification

## Purpose
Define cómo comprueba un agente de código el arreglo de un error, cuándo deja de insistir en una verificación que falla y cómo evita hacerla pasar debilitándola.

## Requirements

### Requirement: La verificación no se debilita
El agente NO DEBE (MUST NOT) hacer pasar un paso desactivando, omitiendo o debilitando su verificación.

#### Scenario: Test que sigue en rojo
- **CUANDO** un test no pasa
- **ENTONCES** el agente no lo borra, no lo salta ni relaja su aserción

#### Scenario: Cambia el comportamiento pedido
- **CUANDO** el requerimiento o la spec que aprobó el dueño cambian lo que un test comprueba
- **ENTONCES** actualizar el test no es debilitarlo
- **Y** sin ese cambio aprobado, relajar la aserción sí es debilitarlo

#### Scenario: Omitir un control
- **CUANDO** un paso solo puede pasar omitiendo un control
- **ENTONCES** el agente necesita la aprobación del dueño en su propio mensaje, anotada con su cita y fecha antes de la revisión
- **Y** nadie más la da ni una nota; sin ella el control se aplica

### Requirement: Detenerse cuando no avanza
Si una verificación sigue fallando tras unos 3 intentos reales sin avance, el agente DEBE (MUST) detenerse e informar qué falla, qué probó y qué propone.

#### Scenario: Sigue fallando
- **CUANDO** una verificación sigue fallando tras unos 3 intentos reales sin avance
- **ENTONCES** el agente se detiene e informa, también en modo sin pausas

#### Scenario: Avance claro
- **CUANDO** cada intento resuelve una falla distinta y queda menos por corregir
- **ENTONCES** el agente puede seguir

### Requirement: Reproducir antes de corregir
Antes de corregir un error, el agente DEBE (MUST) reproducirlo y comprobar el arreglo contra esa reproducción.

#### Scenario: Error reproducible
- **CUANDO** el agente va a corregir un error que puede reproducir
- **ENTONCES** lo reproduce antes de cambiar el código
- **Y** comprueba el arreglo sobre esa misma reproducción

#### Scenario: No se puede reproducir
- **CUANDO** el error no se puede reproducir
- **ENTONCES** el agente lo dice y no presenta el arreglo como comprobado

### Requirement: Probar el supuesto que falla
Si dos arreglos basados en el mismo supuesto fallan, el agente DEBE (MUST) escribir el supuesto y probarlo antes del tercero.

#### Scenario: Dos arreglos fallidos
- **CUANDO** dos arreglos que parten del mismo supuesto no corrigen el error
- **ENTONCES** el agente escribe el supuesto y lo comprueba antes de intentar otro arreglo
