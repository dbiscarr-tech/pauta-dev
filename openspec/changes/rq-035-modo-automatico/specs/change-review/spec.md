## MODIFIED Requirements

### Requirement: Hallazgos que esperan al dueño
Un hallazgo NO DEBE (MUST NOT) corregirse sin el dueño cuando es Alto o Crítico, cuando es de seguridad (salvo lo que libera el modo automático) o cuando exige elegir un comportamiento o una regla de negocio no definidos. Queda en «Pendiente» y, mientras tanto, la tarea de revisión no se marca, el change no se archiva y el requerimiento no pasa a ✅.

#### Scenario: Hallazgo de seguridad
- **CUANDO** la revisión de seguridad reporta un hallazgo, aunque sea Bajo, sin modo automático
- **ENTONCES** queda en «Pendiente» y el agente se lo muestra al dueño y espera

#### Scenario: Corrección que exige elegir comportamiento
- **CUANDO** un hallazgo Medio solo se corrige eligiendo entre dos comportamientos que ni el `design.md` ni la spec definen
- **ENTONCES** queda en «Pendiente» y el agente presenta las opciones al dueño

#### Scenario: Hallazgo alto
- **CUANDO** una revisión reporta un hallazgo de severidad Alta, con o sin modo automático
- **ENTONCES** queda en «Pendiente» y el change no se archiva hasta que el dueño decida

## ADDED Requirements

### Requirement: Hallazgos de seguridad en modo automático
En modo automático y con revisión de seguridad independiente («sí»), los hallazgos de seguridad Medios, Bajos e Info marcados delegables DEBEN (MUST) corregirse sin esperar al dueño. Dejar como está uno Medio o Bajo DEBE (MUST) esperarlo. `review.md` DEBE (MUST) anotar que el dueño activó el modo.

#### Scenario: Hallazgo medio de seguridad
- **CUANDO** en modo automático una revisión independiente reporta un hallazgo Medio con una corrección que no exige elegir
- **ENTONCES** el agente lo corrige, anota «Corregido (delegado)» y lo lista en el PR

#### Scenario: Revisión parcial
- **CUANDO** la revisión de seguridad es «parcial» o «no»
- **ENTONCES** todos sus hallazgos esperan al dueño

#### Scenario: Aceptar el riesgo
- **CUANDO** el agente cree que un hallazgo Medio de seguridad no merece corrección
- **ENTONCES** lo deja en «Pendiente» con su razón
