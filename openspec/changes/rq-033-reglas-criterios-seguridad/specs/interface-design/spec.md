# Spec Delta

## ADDED Requirements

### Requirement: Herramientas de quien recorre
El subagente que recorre DEBE (MUST) pedirse con el tipo de agente más restringido que ofrezca navegador, sin edición de archivos ni shell donde exista. La skill NO DEBE (MUST NOT) presentar como control técnico lo que ese tipo no impida, incluido el acceso al código o a la base.

#### Scenario: Sin un tipo restringido
- **CUANDO** el agente solo ofrece subagentes con todas las herramientas
- **ENTONCES** el recorrido sigue, y el encargo y el informe dicen que no escribir ni leer el código o la base es norma de conducta
