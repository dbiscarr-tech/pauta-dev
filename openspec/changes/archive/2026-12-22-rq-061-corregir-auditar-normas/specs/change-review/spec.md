# Spec Delta

## MODIFIED Requirements

### Requirement: Roles de los subagentes
Quien investiga o analiza DEBE (MUST) limitarse a leer, con un tipo de solo lectura donde exista, salvo el informe que su skill escribe en la ruta que las reglas nombran; documentar es implementar. Quien revisa NO DEBE (MUST NOT) escribir fuera de `review.md`; sin OpenSpec la sesión pone su texto en el PR. Quien implementa NO DEBE (MUST NOT) commitear, publicar ni usar credenciales de producción.

#### Scenario: Revisión sin OpenSpec
- **CUANDO** un subagente revisa un diff de un proyecto sin OpenSpec
- **ENTONCES** devuelve el texto y la sesión lo pone en el PR, sin que el subagente escriba archivos

#### Scenario: Informe de una skill
- **CUANDO** un subagente corre `/recorrido-arquitectura`
- **ENTONCES** el único archivo que puede escribir es su informe en `docs/arquitectura/`
