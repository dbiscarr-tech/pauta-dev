## ADDED Requirements

### Requirement: Informe crudo de cada lente
La sesión DEBE (MUST) guardar lo que devuelve cada revisor, sin cambiarlo, en `review-raw/<n>-<lente>.md` del change, y commitearlo antes de escribir `review.md`. Cada fila C o S de `review.md` DEBE (MUST) tener la misma severidad y clasificación que en el informe crudo, y ninguna fila del informe DEBE (MUST NOT) faltar en `review.md`; un test lo comprueba.

#### Scenario: Consolidación fiel
- **CUANDO** `review.md` repite la severidad y la clasificación de cada fila del informe crudo
- **ENTONCES** el test pasa

#### Scenario: Severidad cambiada al consolidar
- **CUANDO** un hallazgo Alto del informe aparece como Medio en `review.md`
- **ENTONCES** el test falla y nombra el hallazgo

#### Scenario: Hallazgo quitado al consolidar
- **CUANDO** una fila del informe crudo no está en `review.md`
- **ENTONCES** el test falla

#### Scenario: Mismo defecto en las dos lentes
- **CUANDO** la fila S dice «duplica C2», C2 es de la otra lente y la fila S sube a la severidad del informe de C2
- **ENTONCES** el test lo acepta
- **Y** si la fila baja, cita una fila de su propia lente o no cita ninguna, el test falla

### Requirement: Rango de la revisión fijado por la skill
El encargo de cada lente DEBE (MUST) llevar el rango desde `git merge-base main HEAD` hasta la cabeza, calculado por la skill; la sesión NO DEBE (MUST NOT) elegirlo ni acotarlo. Solo el dueño lo cambia, con el argumento, en un mensaje propio. El informe DEBE (MUST) abrir con `Rango: <base>..<cabeza>`.

#### Scenario: Rango por defecto
- **CUANDO** se lanza una revisión sin argumento
- **ENTONCES** el encargo lleva el rango del `merge-base` con `main` hasta la cabeza

#### Scenario: Cabeza distinta en review.md
- **CUANDO** la cabeza de `Rango:` no es la de «sobre `<base>...<commit>`» de `review.md`
- **ENTONCES** el test falla
