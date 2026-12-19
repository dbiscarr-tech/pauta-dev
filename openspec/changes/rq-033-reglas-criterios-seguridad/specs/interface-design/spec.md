# Spec Delta

## ADDED Requirements

### Requirement: Herramientas de quien recorre
El subagente que recorre DEBE (MUST) pedirse con el tipo de agente más restringido que ofrezca navegador sin edición de archivos ni shell. Si el agente no ofrece ese tipo, la skill NO DEBE (MUST NOT) presentar el solo lectura como control técnico.

#### Scenario: Sin un tipo restringido
- **CUANDO** el agente solo ofrece subagentes con todas las herramientas
- **ENTONCES** el recorrido sigue, y el encargo y el informe dicen que el solo lectura es norma de conducta
