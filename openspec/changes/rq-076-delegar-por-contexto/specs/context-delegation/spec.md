## ADDED Requirements

### Requirement: La exploración larga se delega
`global/METODO.md` DEBE (MUST) pedir que la exploración que se espera que tome 5 o más pasos de lectura, y de la que la sesión solo necesita la conclusión, la haga un subagente de solo lectura.

#### Scenario: Búsqueda en muchos archivos
- **CUANDO** la sesión necesita recorrer muchos archivos para responder una pregunta
- **ENTONCES** la encarga a un subagente de solo lectura

#### Scenario: Archivo que se va a editar
- **CUANDO** la sesión necesita leer un archivo para editarlo
- **ENTONCES** lo lee ella misma

### Requirement: Lo que devuelve la exploración evita releer
El anexo de delegación DEBE (MUST) pedir que quien explora devuelva la conclusión, las referencias `archivo:línea` y los fragmentos exactos que la sesión va a usar.

#### Scenario: Encargo de exploración
- **CUANDO** la sesión escribe un encargo para explorar
- **ENTONCES** pide la conclusión, las referencias y los fragmentos necesarios

### Requirement: La salida grande se acota
`global/METODO.md` DEBE (MUST) pedir que la salida de un comando que se espera grande se filtre, cuente o limite antes de imprimirla.

#### Scenario: Registro largo
- **CUANDO** un comando va a imprimir miles de líneas
- **ENTONCES** el agente lo acota
