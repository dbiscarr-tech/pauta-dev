# methodology-metrics Specification

## Purpose
Definir qué mide el script de medición de la metodología, de dónde saca los datos y cómo se usa, para ver cómo va el flujo de un proyecto sin recontar a mano y sin convertir las cifras en metas.

## Requirements

### Requirement: Medición de solo lectura
El script de medición DEBE (MUST) calcular, para un proyecto, el tiempo de issue a merge, los hallazgos por revisión y el porcentaje corregido, los hallazgos Altos o Críticos por change, el porcentaje de revisiones independientes, los PR de arreglo mergeados dentro de 14 días de un merge de funcionalidad y el tamaño del PR. DEBE (MUST) leer solo `review.md`, git y `gh`, y NO DEBE (MUST NOT) escribir archivos ni modificar el repositorio ni GitHub. DEBE (MUST) imprimir el resultado como una tabla Markdown.

#### Scenario: Proyecto con revisiones y PR mergeados
- **CUANDO** se ejecuta contra un proyecto con `review.md` y PR mergeados
- **ENTONCES** imprime cada medida con su cantidad de datos
- **Y** el repositorio y GitHub quedan sin cambios

#### Scenario: Medida sin datos
- **CUANDO** una medida no tiene datos (por ejemplo, ningún PR de arreglo)
- **ENTONCES** se muestra «sin datos» o cero según corresponda, y no falla

#### Scenario: review.md ilegible
- **CUANDO** un `review.md` no se puede leer
- **ENTONCES** el script lo omite, avisa con su ruta y el motivo, y mide el resto
- **Y** el código de salida sigue siendo 0

### Requirement: Cifras informativas
Las cifras NO DEBEN (MUST NOT) tener umbrales ni bloquear el CI, el PR o la «Definición de terminado». El script NO DEBE (MUST NOT) medir líneas de código generadas ni consumo de tokens como indicador de calidad o de productividad.

#### Scenario: Cifra mala
- **CUANDO** una medida sale peor que en la medición anterior
- **ENTONCES** el script no falla ni exige nada; la lectura queda para Diego

### Requirement: Revisiones desde origin/main
La medición DEBE (MUST) leer los `review.md` de `origin/main` y NO DEBE (MUST NOT) medir changes que solo están en la carpeta de trabajo o en una rama sin mergear. Si el proyecto no tiene `origin/main`, DEBE (MUST) leer la carpeta en disco y avisarlo en «Avisos». NO DEBE (MUST NOT) hacer `git fetch`.

#### Scenario: Change sin mergear
- **CUANDO** un `review.md` existe en la carpeta pero no en `origin/main`
- **ENTONCES** no cuenta en las medidas

#### Scenario: Proyecto sin origin/main
- **CUANDO** el proyecto no tiene `origin/main`
- **ENTONCES** lee la carpeta en disco y avisa que puede incluir changes sin mergear

### Requirement: Decisiones corregidas
Un hallazgo DEBE (MUST) contarse como corregido si su decisión, sin las marcas de negrita, empieza con «Corregido» o con la decisión del dueño («Opción …», «Decisión …») seguida de «Corregido». Una decisión que no cumple, como «Pendiente» o «Se deja como está», NO DEBE (MUST NOT) contarse.

#### Scenario: Decisión en negrita
- **CUANDO** la decisión es `**Corregido (delegado)** (2026-11-22, commit abc)`
- **ENTONCES** el hallazgo cuenta como corregido

#### Scenario: Decisión del dueño y luego la corrección
- **CUANDO** la decisión es `**Opción A (Diego, 2026-12-05).** Corregido en abc`
- **ENTONCES** el hallazgo cuenta como corregido
