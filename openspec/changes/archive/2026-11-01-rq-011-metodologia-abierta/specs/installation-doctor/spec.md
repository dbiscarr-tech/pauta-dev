## ADDED Requirements

### Requirement: Diagnóstico de solo lectura
`ia_dev doctor` DEBE (MUST) comparar, para cada agente con instalación registrada, los archivos del manifiesto con los del disco y con los del paquete, e informar por archivo si está al día, falta («missing»), fue editado («edited») o está desactualizado («outdated»). También DEBE (MUST) informar, por sección (cada agente y la común, esta última una sola vez), los archivos que el paquete instalaría y el manifiesto no lista («new») y los que el manifiesto lista y el paquete ya no instala («removed»); un archivo quitado se informa una sola vez como «removed», sin importar si sigue en disco o falta, y no como «missing», «edited» ni «up to date». NO DEBE (MUST NOT) escribir ni borrar nada, ni crear el manifiesto. Termina con código 0 si todo está al día y con 1 si hay algo que ver.

#### Scenario: Todo al día
- **CUANDO** el usuario corre `ia_dev doctor` justo después de `ia_dev setup`
- **ENTONCES** informa que todo está al día y termina con código 0

#### Scenario: Archivo editado
- **CUANDO** el usuario editó un archivo instalado y corre `ia_dev doctor`
- **ENTONCES** lo lista como «edited», sugiere `ia_dev setup` para verlo en el plan y no modifica el archivo

#### Scenario: Archivo que falta
- **CUANDO** se borró un archivo registrado en el manifiesto
- **ENTONCES** `doctor` lo lista como «missing» y termina con código 1

#### Scenario: Archivo agregado o quitado por el paquete
- **CUANDO** el paquete agregó un archivo (p. ej. un estándar nuevo) y quitó otro respecto de lo instalado
- **ENTONCES** `doctor` lista el primero como «new» y el segundo como «removed», sugiere `ia_dev setup --dry-run` y `ia_dev setup`, termina con código 1 y no modifica nada

#### Scenario: Archivo quitado por el paquete y borrado por el usuario
- **CUANDO** el paquete ya no instala un archivo registrado y el usuario ya lo había borrado
- **ENTONCES** `doctor` lo lista una sola vez como «removed», no como «missing», y no aconseja restaurarlo

#### Scenario: Sin instalación
- **CUANDO** no existe `~/.ia_dev/manifiesto.json`
- **ENTONCES** `doctor` informa que no hay nada instalado, no crea el manifiesto y termina con código 1
