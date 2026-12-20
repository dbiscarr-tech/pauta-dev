# Spec Delta

## Purpose

Limita cuántas veces insiste un agente de código en una verificación que falla y define qué hace al llegar al tope.

## ADDED Requirements

### Requirement: Tope de 3 intentos por paso
Tras 3 intentos fallidos sobre el mismo paso de verificación, el agente DEBE (MUST) detenerse e informar qué falla, qué probó y qué propone.

#### Scenario: Tercer intento fallido
- **CUANDO** un paso falla, el agente hace 3 intentos y el paso sigue fallando
- **ENTONCES** no hace un cuarto intento
- **Y** informa qué falla, qué probó y qué propone, y deja el intento anotado

#### Scenario: El error cambia en el mismo paso
- **CUANDO** el mismo paso vuelve a fallar con otro mensaje
- **ENTONCES** la cuenta no vuelve a cero

#### Scenario: El dueño pide seguir
- **CUANDO** el dueño pide en su propio mensaje que siga
- **ENTONCES** el agente dispone de otros 3 intentos sobre ese paso

#### Scenario: Modo automático
- **CUANDO** el modo automático está activo y un paso llega al tope
- **ENTONCES** el agente informa y pregunta, y avanza solo con lo que no depende de ese paso

### Requirement: La verificación no se debilita
El agente NO DEBE (MUST NOT) hacer pasar un paso desactivando, omitiendo o debilitando su verificación.

#### Scenario: Test que sigue en rojo
- **CUANDO** un test no pasa
- **ENTONCES** el agente no lo borra, no lo salta ni relaja su aserción para dejar el paso en verde
