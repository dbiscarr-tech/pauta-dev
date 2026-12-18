# deprecation-checks Specification

## Purpose
Definir qué avisos de deprecación detecta el gate de calidad de un proyecto, cuáles hacen fallar el `check` y el CI y cuáles solo se reportan, para que no se arrastren sin que nadie los vea.

## Requirements

### Requirement: Dependencia directa deprecada falla el gate
El gate DEBE (MUST) fallar cuando una dependencia directa del proyecto (de `dependencies`, `devDependencies` u `optionalDependencies`) está deprecada en el registro de npm, y el mensaje DEBE (MUST) nombrar el paquete, la versión y el motivo que da el registro. Una dependencia con excepción vigente en `.deprecations-allow` NO DEBE (MUST NOT) hacer fallar el gate, y la excepción DEBE (MUST) llevar su motivo y hasta cuándo.

#### Scenario: Dependencia directa deprecada
- **CUANDO** el log de `npm ci` contiene `npm warn deprecated eslint@9.39.5: …` y `eslint` es dependencia directa
- **ENTONCES** el script termina con código distinto de 0 y nombra `eslint@9.39.5` y el motivo

#### Scenario: Excepción documentada
- **CUANDO** la dependencia directa deprecada figura en `.deprecations-allow` con motivo y fecha
- **ENTONCES** el gate no falla por ella y el resumen la lista como excepción

### Requirement: Deprecaciones transitivas visibles
Las dependencias transitivas deprecadas y los demás avisos de deprecación del log NO DEBEN (MUST NOT) hacer fallar el gate, pero DEBEN (MUST) quedar reportados en el resumen del job de CI, con el paquete que trae la dependencia transitiva cuando se pueda determinar.

#### Scenario: Transitiva deprecada
- **CUANDO** el log contiene `npm warn deprecated glob@7.2.3` y `glob` no es dependencia directa
- **ENTONCES** el script termina con código 0
- **Y** el resumen lista `glob@7.2.3` con quién lo trae

### Requirement: APIs deprecadas del código
El lint DEBE (MUST) fallar ante el uso de una API marcada `@deprecated`, y los tests DEBEN (MUST) correr de modo que una deprecación de Node (`DeprecationWarning`) haga fallar la prueba.

#### Scenario: Uso de una API deprecada
- **CUANDO** el código llama a una función marcada `@deprecated`
- **ENTONCES** `npm run lint` falla nombrando la API y su línea
