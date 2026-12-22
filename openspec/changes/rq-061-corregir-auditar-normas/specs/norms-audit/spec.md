# Spec Delta

## Purpose

La auditoría de cumplimiento (`/auditar-normas`) mide un proyecto con la evidencia de sus sesiones y con las normas vigentes.

## ADDED Requirements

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

### Requirement: Normas desde su fuente vigente
La skill DEBE (MUST) tomar de las reglas vigentes cuándo se exige la revisión de seguridad y quién mergea, y NO DEBE (MUST NOT) fijar una lista o un nombre propios para eso.

#### Scenario: revisión de seguridad
- **CUANDO** un PR toca algo de la tabla de riesgo de `/revisar-cambio`
- **ENTONCES** la auditoría busca su revisión de seguridad en `review.md` (sin OpenSpec, en el PR)

#### Scenario: escaneo de secretos
- **CUANDO** audita el gate de calidad
- **ENTONCES** comprueba que el CI escanea los secretos del historial
