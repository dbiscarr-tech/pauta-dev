# Spec Delta

## ADDED Requirements

### Requirement: Heredoc dudoso en Claude Code
En Claude Code, el hook DEBE (MUST) pedir confirmación cuando no puede saber con certeza dónde empieza o termina un heredoc como lo lee el shell. Esta regla NO DEBE (MUST NOT) quitar una pregunta ni una negación que el hook ya daba, y un heredoc corriente con su cierre exacto NO DEBE (MUST NOT) provocar una pregunta por sí mismo.

#### Scenario: Delimitador que no es una palabra simple
- **CUANDO** el delimitador va partido por comillas o barra (`E"F"`), o lleva caracteres que el hook no reconoce (`<<!`)
- **ENTONCES** pide confirmación

#### Scenario: Cierre que no es exacto
- **CUANDO** el heredoc no tiene cierre, o antes de él hay una línea que solo se le parece (con espacios, o que no empieza en el inicio de la línea)
- **ENTONCES** pide confirmación

#### Scenario: Cuerpo sin comillas que cambia las líneas
- **CUANDO** el delimitador va sin comillas y el cuerpo tiene una línea terminada en `\`, una sustitución precedida por `\\` o una sustitución que no se cierra en su línea
- **ENTONCES** pide confirmación

#### Scenario: `<<` que no abre un heredoc
- **CUANDO** `<<` aparece dentro de `${…}` o de `[…]` (`a[1<<2]=3`)
- **ENTONCES** pide confirmación

#### Scenario: Contexto en que el shell corta distinto
- **CUANDO** el heredoc va dentro de comillas invertidas, el `<<` está partido por una continuación, o el shell puede cerrarlo en otro punto dentro de `$( )` o `<( )`
- **ENTONCES** pide confirmación

#### Scenario: Heredoc corriente
- **CUANDO** el agente ejecuta `cat <<EOF > notas.txt` o `git commit -m "$(cat <<'EOF' …)"` con su cierre exacto
- **ENTONCES** la regla no agrega ninguna pregunta

#### Scenario: Una negación se mantiene
- **CUANDO** la línea tiene un heredoc dudoso y además `git push --force`
- **ENTONCES** se niega, no solo pregunta
