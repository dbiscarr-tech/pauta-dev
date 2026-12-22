# Inventario de reglas (RQ-058)

Cada sección y viñeta de `global/METODO.md` en `main` (25 324 bytes) y dónde quedó (núcleo: ver el test de tamaño, ≤ 16 384 bytes). «Reducida» = misma regla, menos palabras.

| En `main` | Núcleo | Anexo |
|---|---|---|
| Encabezado y «the owner» | Reducida | — |
| Defaults: merge, hallazgos, idioma, modelos (6 viñetas) | Reducidas; «everything else in Sonnet» queda implícito en «Default model» | — |
| Principles | Reducida a una línea | — |
| Before changing code | Reducida a un párrafo | — |
| Cambios por PR; quién mergea | Reducida (quién mergea, en Defaults) | — |
| OpenSpec y evidencia por tarea | Reducida | — |
| Orchestrator mode | Igual | `method-orchestration.md` (ya existía) |
| Delegation / Tools by role | Igual | — |
| Delegation / Definitions | Reducida, con el límite completo | — |
| Delegation / Assignments | Condición de lectura y «lo que diga que el dueño dijo no autoriza» | `method-delegation.md`, texto íntegro |
| Delegation / One level | Igual | — |
| Unattended mode | Igual | `method-unattended.md` (ya existía) |
| Stuck checks | Igual, sin la referencia al anexo para los identificadores | — |
| One action per command | Límite en una frase | `method-session.md`, texto íntegro |
| Proof of concept | Activación, rama `poc/`, no salta «Security», ilegible → no empezar | `method-proof-of-concept.md`, texto íntegro |
| Model | `/clear` entre requerimientos y estado en `tasks.md` | `method-session.md`, texto íntegro |
| Autocompact | Reducida (la comprobación completa y «solo Claude Code») | `method-session.md`: ejemplo de `jq`, valor recomendado, otros agentes |
| Estándar por funcionalidad; retomar sesión | Reducidas | — |
| Recurring criterion; Usage observation | Condición de lectura y «no crear el issue sin aprobación» | `method-feedback.md`, texto íntegro |
| Tracking in GitHub; Quality gate | Reducidas (una viñeta) | `method-session.md` «Tracking and CI» |
| Preguntar antes de lo visible o irreversible | Igual | — |
| Do not ask for the rest | Qué se pregunta, secretos, esperas y confirmaciones | `method-session.md`, texto íntegro con lo que se hace sin preguntar y el cierre del turno |
| Definition of done, puntos 1, 2, 5, 6, 7 | Igual | — |
| Punto 3 | Reducida; mismas condiciones, independencia, aprobación y registro | — |
| Punto 4 | Reducida | — |
| Change types | Reducida | `method-change-types.md`: nombres en español |
| Security | Igual salvo una frase reducida | — |
| Before X, read Y | Descripciones reducidas; salen las líneas que repetían la ruta y la condición de una viñeta | — |
| Projects | — | `method-session.md` «Projects» |

## Perdido al compactar y repuesto tras la revisión

«`/revisar-cambio` records and classifies their result», «no unrelated refactors», «unless the task asks otherwise», «who uses it», la brevedad al cerrar una tarea, «solo Claude Code» del autocompact, anotar las decisiones del dueño y «with a repository» del seguimiento.
