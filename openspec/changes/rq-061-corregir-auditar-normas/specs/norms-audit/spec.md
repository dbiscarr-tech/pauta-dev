# Spec Delta

## Purpose

La auditoría (`/auditar-normas`) comprueba lo que no cubren el CI ni las revisiones: que lo declarado se hizo, que el seguimiento cuadra y que el agente es coherente entre proyectos.

## ADDED Requirements

### Requirement: Tres comprobaciones
La skill DEBE (MUST) comprobar solo estas tres cosas: pasos declarados contra las sesiones, issues y tablero contra los requerimientos, y coherencia entre proyectos. NO DEBE (MUST NOT) modificar nada salvo escribir su informe.

#### Scenario: paso declarado sin rastro
- **CUANDO** un PR declara una revisión y las sesiones de su rama no la muestran
- **ENTONCES** el informe la marca como no cumplida, o no verificable si no hay transcripción ni `review.md`

#### Scenario: requerimiento hecho con issue abierto
- **CUANDO** una fila está ✅ y su issue sigue abierto
- **ENTONCES** el informe lo lista con su enlace

#### Scenario: un paso en un proyecto y no en otro
- **CUANDO** el agente hace un paso en un proyecto y lo omite en otro del mismo período
- **ENTONCES** el informe nombra la diferencia

### Requirement: Pasos exigidos desde las reglas vigentes
La skill DEBE (MUST) leer qué pasos exigir de la «Definition of done» vigente y de la tabla de riesgo de `/revisar-cambio`, y NO DEBE (MUST NOT) fijar una lista propia.

#### Scenario: revisión de seguridad
- **CUANDO** la tabla de riesgo pide la lente de seguridad para lo que toca un PR
- **ENTONCES** la auditoría busca su revisión de seguridad

#### Scenario: commit directo a main
- **CUANDO** el rango tiene un commit en `main` que no entró por un PR
- **ENTONCES** el informe lo marca como no cumplido

### Requirement: Informe sin datos ajenos
El informe y sus issues DEBEN (MUST) escribir las rutas sin la carpeta personal y, en un repositorio público, NO DEBEN (MUST NOT) nombrar otros proyectos ni sus ramas.

#### Scenario: repositorio público
- **CUANDO** se audita un repositorio público y la comparación encuentra una diferencia con otro proyecto
- **ENTONCES** la diferencia se dice en el chat y el informe no nombra el otro proyecto

### Requirement: Transcripciones de todas las carpetas conocidas
El script de sesiones DEBE (MUST) leer las transcripciones del proyecto en `~/.claude`, en `CLAUDE_CONFIG_DIR` y en las carpetas de Claude Code que registró la instalación, y NO DEBE (MUST NOT) contar dos veces una entrada repetida. Solo lee.

#### Scenario: trabajo en otra carpeta de configuración
- **CUANDO** las sesiones del proyecto están en una carpeta distinta de `~/.claude`
- **ENTONCES** sus revisiones y comandos aparecen en la tabla por rama
- **Y** la salida dice qué carpetas leyó

#### Scenario: la misma sesión en dos carpetas
- **CUANDO** una sesión está copiada en dos carpetas
- **ENTONCES** cada entrada se cuenta una vez

#### Scenario: sin instalación registrada
- **CUANDO** el registro de la instalación no existe o no se puede leer
- **ENTONCES** lee `~/.claude` y `CLAUDE_CONFIG_DIR`
