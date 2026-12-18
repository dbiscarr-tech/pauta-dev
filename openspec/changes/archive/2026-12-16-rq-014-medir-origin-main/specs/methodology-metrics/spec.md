## ADDED Requirements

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
