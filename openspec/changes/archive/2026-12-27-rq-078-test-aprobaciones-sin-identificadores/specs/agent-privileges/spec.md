# Spec Delta

## ADDED Requirements

### Requirement: Anotaciones de aprobación completas
`npm run check` DEBE (MUST) fallar si el `design.md` o el `review.md` de un change en curso, o archivado después de RQ-075, menciona en prosa una aprobación del dueño con cita y fecha sin un registro de esa cita con `session_id` y `uuid` en el mismo archivo, o tiene una línea `Aprobación:` incompleta. Una línea que declara «sin verificar» NO DEBE (MUST NOT) fallar.

#### Scenario: Aprobación anotada sin identificadores
- **CUANDO** el `design.md` dice «Propuesta aprobada por el dueño («si», AAAA-MM-DD)» y no hay registro completo de «si»
- **ENTONCES** la comprobación falla y nombra el archivo y la línea

#### Scenario: Mención con su registro en el mismo archivo
- **CUANDO** la prosa cita la aprobación y el archivo tiene `Aprobación: «cita», fecha, sesión, mensaje`
- **ENTONCES** la comprobación pasa

#### Scenario: Sin verificar
- **CUANDO** la línea de la aprobación dice «sin verificar»
- **ENTONCES** la comprobación pasa, y la aprobación sigue sin autorizar nada

#### Scenario: Fila de un hallazgo
- **CUANDO** una fila de la tabla de `review.md` cita una aprobación
- **ENTONCES** la comprobación no la mira
