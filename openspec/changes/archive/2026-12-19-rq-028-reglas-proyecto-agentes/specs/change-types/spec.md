# Spec Delta

## MODIFIED Requirements

### Requirement: Tipos de change en la metodología
`global/METODO.md` DEBE (MUST) tener una sección «Change types» con los tipos app web, infraestructura y configuración, biblioteca compartida, metodología o contenido, análisis o decisión y trámite. Cada tipo DEBE (MUST) decir su gate, dónde se prueba y su nivel de OpenSpec. Un proyecto sin tipo declarado DEBE (MUST) tratarse como app web, con la «Definición de terminado» actual sin cambios.

#### Scenario: Proyecto sin tipo declarado
- **CUANDO** las reglas de un proyecto (`AGENTS.md` o `CLAUDE.md`) no declaran tipo ni el `proposal.md` de un change declara otro
- **ENTONCES** el change es de tipo app web y rigen los siete puntos de la «Definición de terminado» como están

#### Scenario: Change de otro tipo
- **CUANDO** el `proposal.md` declara el tipo infraestructura y configuración
- **ENTONCES** el gate, el «probado en…» y el nivel de OpenSpec son los de ese tipo en «Change types», y el resto de la «Definición de terminado» no cambia

### Requirement: Plantillas y revisión reconocen el tipo
Las plantillas de `/nuevo-proyecto` DEBEN (MUST) permitir declarar el tipo del proyecto y el estado ⏸, y `/revisar-cambio` DEBE (MUST) revisar el diff con el gate del tipo del change.

#### Scenario: Proyecto nuevo de infraestructura
- **CUANDO** se crea un proyecto con `/nuevo-proyecto` y se elige infraestructura y configuración
- **ENTONCES** su `AGENTS.md` declara el tipo y su `docs/REQUIREMENTS.md` incluye ⏸ en los estados
