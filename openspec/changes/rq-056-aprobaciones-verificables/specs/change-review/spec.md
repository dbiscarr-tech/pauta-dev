## ADDED Requirements

### Requirement: La revisión de seguridad comprueba las aprobaciones
La revisión de seguridad DEBE (MUST) ejecutar el script de verificación de aprobaciones sobre cada aprobación anotada en `design.md` o `review.md` (omitir un control, revisión de seguridad sin contexto limpio, modo sin pausas) y anotar el resultado en su sección de `review.md`. Una aprobación que el script rechaza DEBE (MUST) ser un hallazgo que espera al dueño; una «sin verificar» DEBE (MUST) informarse al dueño. Cuando no hay aprobaciones anotadas, la revisión NO DEBE (MUST NOT) inventar la comprobación.

#### Scenario: Aprobación que el script rechaza
- **CUANDO** `design.md` anota «aprobado por el dueño» con una cita que no está en un mensaje suyo de esa sesión
- **ENTONCES** la revisión de seguridad registra un hallazgo que espera al dueño

#### Scenario: Aprobación verificada
- **CUANDO** el script confirma la cita, el `session_id` y el `uuid`
- **ENTONCES** `review.md` lo anota y no hay hallazgo

#### Scenario: Sin aprobaciones
- **CUANDO** el change no anota ninguna aprobación
- **ENTONCES** la revisión lo dice y no corre el script
