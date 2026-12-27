## MODIFIED Requirements

### Requirement: Mínimo privilegio del agente
Un agente de código NO DEBE (MUST NOT) tener credenciales de producción. DEBE (MUST) trabajar solo en ramas propias y PR, y NO DEBE (MUST NOT) hacer push a `main`. El merge es del dueño del repositorio, salvo que el valor configurable «quién decide el merge» de las reglas instaladas diga que lo hace el agente; o que el modo autónomo esté activo, solo hacia `integracion`; en ambos casos con el CI en verde y la Definición de terminado cumplida. Mientras los permisos de cada agente no lo impongan, es una norma de conducta y no un control técnico.

#### Scenario: Agente sin acceso a producción
- **CUANDO** un agente trabaja en un repositorio
- **ENTONCES** no dispone de credenciales de producción
- **Y** trabaja solo en ramas propias y PR

#### Scenario: Intento de push a main
- **CUANDO** el agente necesita publicar un cambio
- **ENTONCES** lo hace desde una rama propia mediante un PR
- **Y** nunca por push a `main`

#### Scenario: Merge por defecto
- **CUANDO** el valor «quién decide el merge» no se ha cambiado
- **ENTONCES** el agente abre el PR y se detiene, y el merge lo hace el dueño

#### Scenario: Merge delegado al agente
- **CUANDO** el dueño fijó que el agente decide el merge y el CI está en verde con la Definición de terminado cumplida
- **ENTONCES** el agente puede mergear el PR
- **Y** con el CI en rojo o un hallazgo sin decisión no lo mergea

#### Scenario: Merge en modo autónomo
- **CUANDO** el modo autónomo está activo y el PR va a `integracion`
- **ENTONCES** el agente puede mergearlo
- **Y** un PR hacia `main` queda para el dueño
