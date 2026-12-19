# agent-portability Specification

## Purpose
Que las reglas, el catálogo, las skills y las plantillas instaladas se puedan seguir con cualquier agente de código soportado, y que se diga lo que no.

## Requirements

### Requirement: Referencias válidas en cualquier agente
El contenido instalado NO DEBE (MUST NOT) indicar una ruta o un comando propio de un agente como si valiera en todos. Cuando lo nombre, DEBE (MUST) decir de qué agente es.

#### Scenario: Reglas globales en otro agente
- **CUANDO** un agente que no es Claude Code sigue un texto que remite a las reglas globales
- **ENTONCES** la referencia no depende de `~/.claude/CLAUDE.md`

### Requirement: Alternativa o límite declarado
Cada paso que necesite una función que no todos los agentes tienen DEBE (MUST) decir qué hacer sin ella, o que no está soportado. La alternativa NO DEBE (MUST NOT) relajar un control de seguridad, de revisión ni de aprobación.

#### Scenario: Agente sin subagentes ni navegador
- **CUANDO** un paso pide un subagente o un navegador y el agente no lo tiene
- **ENTONCES** el texto dice cómo seguir o que el paso no se hace, y que se informa al dueño

#### Scenario: Revisión sin contexto limpio
- **CUANDO** el agente no puede revisar en un contexto limpio
- **ENTONCES** rigen las mismas reglas de «no independiente» y de aprobación del dueño

### Requirement: Soporte publicado por agente
El README DEBE (MUST) tener, por agente soportado y capacidad (reglas, skills, subagentes, permisos, auditoría), si funciona, tiene alternativa o no se soporta, y si se probó o sale de la documentación.

#### Scenario: Agente sin probar
- **CUANDO** un agente no se ha probado instalado
- **ENTONCES** la tabla lo dice «según la documentación», no «probado»
