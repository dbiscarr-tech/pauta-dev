# Spec Delta

## REMOVED Requirements

### Requirement: Tope de 3 intentos por paso
**Reason**: las reglas de conteo alargan el método sin una falla observada que las pida.
**Migration**: la reemplaza «Detenerse cuando no avanza».

## ADDED Requirements

### Requirement: Detenerse cuando no avanza
Si una verificación sigue fallando tras unos 3 intentos reales sin avance, el agente DEBE (MUST) detenerse e informar qué falla, qué probó y qué propone.

#### Scenario: Sigue fallando
- **CUANDO** una verificación sigue fallando tras unos 3 intentos reales sin avance
- **ENTONCES** el agente se detiene e informa, también en modo automático

#### Scenario: Avance claro
- **CUANDO** cada intento resuelve una falla distinta y queda menos por corregir
- **ENTONCES** el agente puede seguir

## MODIFIED Requirements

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
