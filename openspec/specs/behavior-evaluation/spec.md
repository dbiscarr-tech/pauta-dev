# behavior-evaluation Specification

## Purpose
Cómo dice el catálogo que se evalúa lo que no es determinista (prompts, agentes, skills): casos y umbral escritos antes de correr, varias corridas y datos inventados.

## Requirements

### Requirement: Entrada de evaluación de comportamiento
El catálogo DEBE (MUST) tener en `integrations.md` una entrada para evaluar comportamiento no determinista, con estado, cuándo se exige, descartado, implementación y verificación.

#### Scenario: Entrada en evaluación
- **CUANDO** se lee la entrada antes de adoptarla
- **ENTONCES** dice «en evaluación» con su fecha y se exige solo a pedido del dueño

### Requirement: Umbral antes de correr
La entrada DEBE (MUST) pedir que los casos y el umbral de aprobación queden escritos antes de la primera corrida y NO DEBE (MUST NOT) permitir bajarlos al ver el resultado.

#### Scenario: Resultado bajo el umbral
- **CUANDO** un caso no alcanza el umbral
- **ENTONCES** el informe lo registra como fallo con el umbral original

### Requirement: Datos de prueba
La entrada DEBE (MUST) exigir datos inventados en los casos y NO DEBE (MUST NOT) permitir datos reales ni credenciales.

#### Scenario: Caso con texto de terceros
- **CUANDO** un caso prueba una instrucción inyectada
- **ENTONCES** el texto es inventado y se corre aislado de repositorios reales
