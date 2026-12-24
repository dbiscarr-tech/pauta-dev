# shareable-method Specification

## Purpose
Publicar el método de trabajo como reglas sin datos personales, con los valores que dependen de una persona configurables, para que otros desarrolladores lo adopten, y revisar los datos personales y secretos antes de abrir el repositorio.

## Requirements

### Requirement: Método sin datos personales
El paquete DEBE (MUST) traer `global/METODO.md` con el método de trabajo (flujo con OpenSpec, Definición de terminado, revisión independiente, seguridad de los agentes) escrito en inglés y sin nombres, correos, rutas de usuario ni preferencias de una persona. Lo que depende de una persona (quién decide el merge, qué hallazgos se delegan al agente, el idioma de las respuestas) DEBE (MUST) estar en una sección de valores configurables, con los de Diego como valores por defecto.

#### Scenario: Método sin lo personal
- **CUANDO** se revisa `global/METODO.md`
- **ENTONCES** no contiene el nombre ni el correo de Diego, ni rutas bajo `/home/`, ni referencias a `products/saas.md` ni a lo específico de Chile

#### Scenario: Valor configurable
- **CUANDO** un desarrollador quiere que el merge lo haga el agente
- **ENTONCES** cambia el valor en la sección de valores configurables de las reglas que instaló, sin editar el resto del método
- **Y** la regla de mínimo privilegio remite a ese valor: el agente solo mergea un PR con el CI en verde y la Definición de terminado cumplida, y nunca hace push directo a `main`

### Requirement: Preferencias personales separadas
`global/CLAUDE.md` DEBE (MUST) contener solo lo personal de Diego (idioma, marcas y los valores que fija para el método). El perfil `personal` DEBE (MUST) instalar `METODO.md` y `CLAUDE.md` en ese orden, y lo instalado (las reglas y los anexos `standards/method-*.md` que ellas mandan leer) NO DEBE (MUST NOT) perder ninguna regla.

#### Scenario: Reglas personales completas
- **CUANDO** se instala `personal`
- **ENTONCES** el archivo de reglas instalado contiene el método y las preferencias de Diego, y los tests de anclas de las reglas siguen pasando

### Requirement: Revisión antes de abrir el repositorio
Antes de hacer público el repositorio DEBE (MUST) existir una revisión escrita, en el `review.md` del change, de los datos personales y de secretos tanto en los archivos del paquete como en el historial de git. La publicación DEBE (MUST) ser la última tarea y NO DEBE (MUST NOT) hacerse sin la aprobación de Diego, aparte de la del change.

#### Scenario: Hallazgo sin resolver
- **CUANDO** la revisión encuentra un dato personal o un secreto en el historial sin decisión de Diego
- **ENTONCES** el repositorio sigue privado y la tarea de publicación no se marca

### Requirement: Licencia y aviso del idioma
El paquete DEBE (MUST) llevar licencia MIT (`LICENSE` y `license` en `package.json`). El README DEBE (MUST) estar en inglés, recorrer un change de punta a punta y avisar que los estándares y las skills están hoy en español.

#### Scenario: Licencia declarada
- **CUANDO** se lee `package.json`
- **ENTONCES** `license` es `MIT` y existe `LICENSE` con ese texto

### Requirement: Metadatos para encontrar el paquete
`package.json` DEBE (MUST) declarar en `keywords` los agentes soportados y los temas del método, y el primer párrafo del `README.md` DEBE (MUST) decir que es para agentes de código con IA y nombrar `AGENTS.md`.

#### Scenario: Palabras clave y presentación
- **CUANDO** se leen `package.json` y el comienzo del `README.md`
- **ENTONCES** `keywords` incluye cada agente soportado, y la descripción y el primer párrafo dicen «AI coding agents»
