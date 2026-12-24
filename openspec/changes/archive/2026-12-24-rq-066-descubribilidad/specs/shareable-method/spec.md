## ADDED Requirements

### Requirement: Metadatos para encontrar el paquete
`package.json` DEBE (MUST) declarar en `keywords` los agentes soportados y los temas del método, y el primer párrafo del `README.md` DEBE (MUST) decir que es para agentes de código con IA y nombrar `AGENTS.md`.

#### Scenario: Palabras clave y presentación
- **CUANDO** se leen `package.json` y el comienzo del `README.md`
- **ENTONCES** `keywords` incluye cada agente soportado, y la descripción y el primer párrafo dicen «AI coding agents»
