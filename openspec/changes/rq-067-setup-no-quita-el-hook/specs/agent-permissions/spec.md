# Spec Delta

## ADDED Requirements

### Requirement: Quitar los permisos se confirma aparte
Cuando un plan quita todos los archivos de permisos instalados de un agente, `ia_dev setup` DEBE (MUST) avisarlo al final del plan, con el agente y su carpeta, y NO DEBE (MUST NOT) aplicarlo sin una confirmación propia de eso o un `--perfil` nombrado junto a `--yes`.

#### Scenario: Aviso en el plan
- **CUANDO** se instala `base` sobre `personal` en Claude Code, también con `--dry-run`
- **ENTONCES** el plan termina avisando que la carpeta quedará sin los permisos de pauta-dev y que las sesiones abiertas deben reiniciarse

#### Scenario: Se rechaza la segunda confirmación
- **CUANDO** el usuario aprueba el plan y no confirma que quiere quitar los permisos
- **ENTONCES** no se escribe ningún archivo y el comando termina con código 0

#### Scenario: Se confirma
- **CUANDO** el usuario confirma las dos preguntas
- **ENTONCES** se aplica el plan completo

#### Scenario: Sin preguntas y con el perfil nombrado
- **CUANDO** se corre `ia_dev setup --agente claude-code --perfil base --yes`
- **ENTONCES** se aplica y el aviso queda en la salida

#### Scenario: Sin preguntas y sin perfil nombrado
- **CUANDO** un plan de `--yes` sin `--perfil` quitaría los permisos
- **ENTONCES** no escribe nada y termina con código 1 pidiendo `--perfil`

#### Scenario: Cambios dentro del hook
- **CUANDO** una versión nueva del paquete quita uno de los archivos del hook y conserva los demás
- **ENTONCES** no hay aviso ni segunda confirmación
