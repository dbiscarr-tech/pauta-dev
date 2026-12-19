# Spec Delta

## MODIFIED Requirements

### Requirement: Preferencias personales separadas
`global/CLAUDE.md` DEBE (MUST) contener solo lo personal de Diego (idioma, marcas y los valores que fija para el método). El perfil `personal` DEBE (MUST) instalar `METODO.md` y `CLAUDE.md` en ese orden, y lo instalado (las reglas y los anexos `standards/method-*.md` que ellas mandan leer) NO DEBE (MUST NOT) perder ninguna regla.

#### Scenario: Reglas personales completas
- **CUANDO** se instala `personal`
- **ENTONCES** el archivo de reglas instalado contiene el método y las preferencias de Diego, y los tests de anclas de las reglas siguen pasando
