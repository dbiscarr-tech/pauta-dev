## ADDED Requirements

### Requirement: Deriva del clon
`ia_dev doctor` DEBE (MUST) informar por sección el commit de origen registrado y, si la ruta del clon existe y es un repositorio de git, cuántos commits tiene el clon por delante de ese commit; si el commit ya no está en el clon (otra rama, historia reescrita), DEBE (MUST) decir que no puede compararlos. Una deriva por delante DEBE (MUST) contar como algo que ver (código de salida 1) y sugerir `ia_dev setup --dry-run`. Una sección sin commit registrado NO DEBE (MUST NOT) producir aviso de deriva. `doctor` NO DEBE (MUST NOT) escribir ni acceder a la red.

#### Scenario: Clon por delante
- **CUANDO** el clon tiene 3 commits posteriores al registrado y el contenido instalado no cambió
- **ENTONCES** `doctor` informa «el clon está 3 commits adelante del instalado (<commit>)», sugiere `ia_dev setup --dry-run` y termina con código 1

#### Scenario: Sin commit registrado
- **CUANDO** la sección viene de npm o de un manifiesto anterior
- **ENTONCES** `doctor` no informa deriva y el código de salida depende solo de los archivos

### Requirement: Aviso de deriva al iniciar sesión en Claude Code
El plugin de permisos de Claude Code DEBE (MUST) incluir un hook `SessionStart` que lea el manifiesto de la carpeta donde está instalado, compare su commit con el `HEAD` del clon y, solo si el clon está por delante, muestre una línea al dueño con el commit instalado, cuántos commits lleva de ventaja y `ia_dev setup`. DEBE (MUST) callar, sin agregar nada al contexto del modelo, si no hay manifiesto, commit, clon o `git`, si no hay deriva o si falla cualquier cosa; NO DEBE (MUST NOT) bloquear ni retrasar la sesión (plazo corto, nunca `block`), ni usar la red (git corre sin traer objetos de un clon parcial), ni ejecutar nada distinto de `git cat-file -e` y `git rev-list` en la ruta registrada, con el commit exactamente de 12 hexadecimales.

#### Scenario: Reglas desactualizadas
- **CUANDO** el clon tiene commits posteriores al instalado y se inicia una sesión
- **ENTONCES** el dueño ve una línea con la deriva y el comando `ia_dev setup`

#### Scenario: Todo al día o sin dato
- **CUANDO** el commit coincide, o no hay manifiesto, commit o clon
- **ENTONCES** no se muestra nada y la sesión inicia igual

#### Scenario: Falla del hook
- **CUANDO** `git` no está o el clon se movió
- **ENTONCES** el hook termina en silencio con código 0
