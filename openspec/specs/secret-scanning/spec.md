# secret-scanning Specification

## Purpose
Buscar credenciales escritas en el historial de git desde el CI, sin exponerlas en el log, con una herramienta de versión fija y excepciones aprobadas por el dueño, para que un secreto no llegue a `main` sin que nadie lo vea.

## Requirements

### Requirement: El CI busca credenciales en el historial
El CI de la plantilla y de este repositorio DEBE (MUST) buscar credenciales en todo el historial en cada PR y cada push a `main`, y quedar en rojo ante un hallazgo.

#### Scenario: Secreto en el historial
- **CUANDO** un commit contiene una credencial de un formato conocido, aunque otro posterior la borre
- **ENTONCES** el job queda en rojo

#### Scenario: Historial sin hallazgos
- **CUANDO** el escaneo no encuentra nada
- **ENTONCES** el paso queda en verde

#### Scenario: Falla otra verificación
- **CUANDO** `npm run check` falla
- **ENTONCES** el escaneo corre igual

### Requirement: El hallazgo no expone el secreto
La salida del escaneo NO DEBE (MUST NOT) mostrar el valor de la credencial encontrada.

#### Scenario: Log de un hallazgo
- **CUANDO** el escaneo encuentra una credencial
- **ENTONCES** el log indica dónde está, sin su valor

### Requirement: La herramienta está fijada
El CI DEBE (MUST) usar una versión fija del escáner y comprobar su SHA-256 contra el valor escrito en el workflow antes de ejecutarlo.

#### Scenario: Binario distinto del fijado
- **CUANDO** la suma del archivo descargado no coincide
- **ENTONCES** no se ejecuta y el job queda en rojo

### Requirement: Las excepciones las aprueba el dueño
Una excepción del escaneo DEBE (MUST) tener la aprobación del dueño anotada según «Excepciones a un control de seguridad»; el agente NO DEBE (MUST NOT) aprobarla.

#### Scenario: Falso positivo
- **CUANDO** el agente cree que un hallazgo es un falso positivo
- **ENTONCES** pide la aprobación del dueño antes de exceptuarlo

#### Scenario: Cambio solo de una excepción
- **CUANDO** un diff solo agrega una huella a `.betterleaksignore`
- **ENTONCES** la revisión incluye la lente de seguridad y exige la aprobación anotada con la huella, el archivo y la regla

#### Scenario: Cambio solo del paso o de la configuración
- **CUANDO** un diff solo cambia el paso del escaneo o su configuración
- **ENTONCES** la revisión incluye la lente de seguridad
