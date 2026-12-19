# subagent-definitions Specification

## Purpose
Fija en definiciones de subagente las herramientas, el modelo y el esfuerzo de quien revisa y de quien implementa, y las instala con `ia_dev setup`.

## Requirements

### Requirement: Instalación de las definiciones
`ia_dev setup` DEBE (MUST) instalar `pauta-revisor` y `pauta-implementador` en la carpeta de subagentes de Claude Code, con los perfiles `base` y `personal`, sin tocar las definiciones propias del usuario.

#### Scenario: Instalación en una carpeta alternativa
- **CUANDO** se instala con `CLAUDE_CONFIG_DIR` definido
- **ENTONCES** las dos definiciones quedan en `agents/` de esa carpeta

#### Scenario: El usuario tiene otros subagentes
- **CUANDO** la carpeta `agents/` ya tiene definiciones con otros nombres
- **ENTONCES** el plan no las cambia ni las quita

#### Scenario: Otro agente de código
- **CUANDO** se instala en un agente distinto de Claude Code
- **ENTONCES** no se instala ninguna definición de subagente

### Requirement: Herramientas del revisor
`pauta-revisor` DEBE (MUST) tener solo herramientas de lectura y la shell, sin edición de archivos, sin lanzar subagentes y sin conectores. Lo que haga por la shell NO DEBE (MUST NOT) presentarse como impedido técnicamente.

#### Scenario: El revisor intenta corregir
- **CUANDO** un subagente `pauta-revisor` intenta editar un archivo con las herramientas de edición
- **ENTONCES** no las tiene disponibles

#### Scenario: Escritura por la shell
- **CUANDO** la definición o las reglas describen al revisor
- **ENTONCES** dicen que no escribir por la shell es una norma de conducta

### Requirement: Herramientas del implementador
`pauta-implementador` DEBE (MUST) poder leer, editar y ejecutar comandos, y NO DEBE (MUST NOT) tener herramientas para lanzar subagentes ni conectores. No commitear ni publicar por la shell es una norma de conducta, además de los permisos instalados.

#### Scenario: El implementador intenta delegar
- **CUANDO** un subagente `pauta-implementador` intenta lanzar otro subagente
- **ENTONCES** no tiene la herramienta

### Requirement: Modelo y esfuerzo fijados
Cada definición DEBE (MUST) fijar modelo (revisor Sonnet, implementador Haiku) y esfuerzo `medium`. El modelo pedido al lanzar, según «Defaults you can change», DEBE (MUST) mandar sobre el de la definición.

#### Scenario: Lente de seguridad
- **CUANDO** la sesión lanza `pauta-revisor` para la seguridad pidiendo Opus
- **ENTONCES** responde Opus

#### Scenario: Implementador que se escala
- **CUANDO** una tarea falla tras una corrección y la sesión la relanza pidiendo el modelo por defecto
- **ENTONCES** corre con ese modelo y las mismas herramientas

### Requirement: Contexto del implementador acotado
`pauta-implementador` DEBE (MUST) compactar su contexto en 100.000 tokens como máximo, donde Claude Code lo admita, y DEBE (MUST) cargar las reglas globales y del proyecto.

#### Scenario: Reglas del proyecto
- **CUANDO** el implementador trabaja en un proyecto con `AGENTS.md` o `CLAUDE.md`
- **ENTONCES** esas reglas están en su contexto

### Requirement: Uso de las definiciones
Las reglas y skills que lanzan un subagente para revisar o implementar DEBEN (MUST) pedir la definición correspondiente donde exista, y seguir con el comportamiento anterior donde no.

#### Scenario: Revisión por lentes
- **CUANDO** `/revisar-cambio` corre en Claude Code con las definiciones instaladas
- **ENTONCES** cada lente se lanza con `pauta-revisor` y su modelo

#### Scenario: Definición no disponible
- **CUANDO** el agente no tiene la definición
- **ENTONCES** la skill lanza un subagente de solo lectura donde exista, como antes

### Requirement: Definición suplantada por el proyecto
Antes de pedir una definición instalada, la sesión DEBE (MUST) buscar en los `.claude/agents/` del repositorio otra con un nombre `pauta-`; si la hay, NO DEBE (MUST NOT) pedir ese tipo y DEBE (MUST) avisar al dueño.

#### Scenario: La rama trae su propio revisor
- **CUANDO** un archivo de `.claude/agents/` del repositorio declara `name: pauta-revisor`, aunque el archivo se llame distinto
- **ENTONCES** la lente corre con el tipo de solo lectura del agente y la definición del proyecto se reporta como hallazgo de seguridad

### Requirement: Definiciones de subagentes en la revisión de seguridad
Un diff que toca definiciones de subagentes DEBE (MUST) pasar la revisión de seguridad.

#### Scenario: Diff que solo agrega una definición
- **CUANDO** el diff solo agrega un archivo en `.claude/agents/`
- **ENTONCES** corren las lentes de código y de seguridad
