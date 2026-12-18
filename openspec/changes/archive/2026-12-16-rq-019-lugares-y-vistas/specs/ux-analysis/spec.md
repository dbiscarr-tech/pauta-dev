## ADDED Requirements

### Requirement: Recomendación de navegación
Cuando un change crea o cambia el menú o las pestañas, `/analizar-ux` DEBE (MUST) aplicar la regla de navegación de `standards/ui.md`, decir qué forma recomienda (menú plano, submenú o pestañas) y por qué, y comparar las dos formas posibles contando los clics de las tareas frecuentes. La decisión es del dueño.

#### Scenario: Tres vistas de una misma cosa
- **CUANDO** una sección tiene lista, priorización y calendario de las mismas iniciativas
- **ENTONCES** la skill recomienda pestañas dentro de la página y muestra los clics de ambas formas

#### Scenario: Lugares distintos
- **CUANDO** un rol ve más de 6 páginas y una sección reúne varias con datos y tareas distintos
- **ENTONCES** la skill recomienda un submenú en la barra lateral
