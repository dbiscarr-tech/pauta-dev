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

#### Scenario: Qué cuenta como intento
- **CUANDO** un paso falla por primera vez y el agente lo vuelve a ejecutar, con o sin cambios
- **ENTONCES** cada nueva ejecución cuenta como un intento y el primer fallo no cuenta

#### Scenario: Cambio de modelo o delegación
- **CUANDO** el agente cambia a un modelo más capaz, o un subagente devuelve el paso y la sesión lo delega otra vez
- **ENTONCES** la cuenta sigue y el subagente tiene el mismo tope

#### Scenario: Sesión nueva
- **CUANDO** el paso se retoma tras `/clear` o en otra sesión
- **ENTONCES** la cuenta se lee de la evidencia de la tarea en `tasks.md` (sin OpenSpec, del PR)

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
