# Design

## Context

`METODO.md` pesa 23 KB y `CLAUDE.md` 3 KB. La tabla de tipos y sus reglas son 3,1 KB; el procedimiento de orquestación y encargos, unos 2,1 KB. Con las condiciones de lectura que quedan, se estiman unos 4,5 KB menos (cerca del 17 %). Los tests de `src/content.test.ts` anclan frases de estas secciones a `METODO.md`.

## Goals / Non-Goals

**Goals:** sacar de la carga permanente lo que solo sirve a veces, sin perder ninguna regla.

**Non-Goals:** borrar o suavizar reglas de seguridad o de revisión; recortar por porcentaje; cambiar el instalador.

## Decisions

- **Los archivos van en `standards/`** (`method-change-types.md`, `method-orchestration.md`, en inglés como el método). Ya se instalan en los dos perfiles, sus rutas se reescriben por agente y `doctor` los cubre. Descartado: una carpeta nueva (pide código en el instalador) y meterlos en skills (se cargan por coincidencia de descripción, no por una condición exacta, y no todos los agentes las activan igual). No son entradas del catálogo: `standards/README.md` lo dice en una línea.
- **Condición de tipos:** leer el archivo si el proyecto o el change declara un tipo distinto de app web, si una verificación no la hace el agente en local, o si un requerimiento está o va a quedar ⏸. Sin nada de eso rige app web, que sigue completa en el método.
- **Condición de orquestación:** leer el archivo antes de entrar en modo orquestador.
- **Si el archivo no se puede leer:** con un tipo declarado, el agente avisa al dueño y no omite ningún punto de la «Definición de terminado»; en orquestación, aplica el change él mismo. Falla hacia el lado estricto.
- **Lo que se queda aunque trate de subagentes:** «Tools by role», «Definitions» y «One level». Son límites de seguridad y no pueden depender de que el agente lea otro archivo. La cláusula que omite la revisión en «análisis o decisión» sí se mueve: sin leer el archivo no hay omisión.
- **Las reglas de los encargos se quedan en `METODO.md`** (decisión del dueño tras las pruebas): fuera del modo orquestador no se leía el anexo (0 de 5). Las cuatro viñetas se fundieron en «Assignments», sin quitar obligaciones.
- **Resultado medido:** reglas instaladas de 25.995 a 23.381 bytes (2,6 KB, 10 %), menos que lo estimado.
- **Dos límites volvieron a `METODO.md`** al comparar el diff (tarea 2.2): el subagente devuelve la decisión que no es suya, y en infraestructura el agente no ejecuta en DEV lo que pide privilegios del dueño.
- **Punto 3 sin cambios.** El issue lo proponía como repetición de `/revisar-cambio`, pero es la puerta de seguridad y la leen también los agentes que no activan la skill.
- **`CLAUDE.md`:** solo se quita lo repetido dentro de las reglas instaladas que no cambia nada si cambia el método. Los valores de merge y modelos se quedan: fijan la preferencia del dueño aunque el valor por defecto del método cambie.

## Arquitectura

No hay código de dominio. `src/domain/` no cambia.

## Estándares

- «Reglas y skills para agentes de código» (`standards/integrations.md`): una sola fuente y reglas sin sintaxis propia de un agente; se aplica a los dos archivos nuevos.
- «Agentes de código: privilegios y entradas no confiables» (`standards/security.md`): los límites quedan en las reglas que siempre se cargan.

## Risks / Trade-offs

- [El agente no lee el archivo cuando la condición se cumple] → condición concreta en el método y sesiones de prueba antes del PR.
- [Se pierde una frase al mover] → el texto se mueve literal y los tests comprueban cada ancla en su nuevo archivo.
- [Un perfil propio sin `estandares`] → aplica la regla de «no se puede leer».

## Pruebas de lectura (2026-12-19, sesiones sin interfaz, solo con las reglas de la rama)

| Caso | Leyó el anexo |
|---|---|
| Change de infraestructura (`method-change-types.md`) | 1 de 1 |
| Aplicar en modo orquestador (`method-orchestration.md`) | 3 de 3, antes de lanzar el subagente |
| Redactar un encargo sin lanzarlo, condición en la viñeta del modo orquestador | 0 de 1 |
| Redactar un encargo sin lanzarlo, condición en «Delegation» y en el índice | 0 de 2 |
| Lanzar un subagente fuera del modo orquestador, mismo texto | 0 de 3 |

**Decisión del dueño:** las reglas de los encargos vuelven a `METODO.md` y se sintetizan.

Con el texto final: modo orquestador 2 de 2 leyó el anexo antes de lanzar. En 2 encargos fuera de ese modo, con las reglas ya en la carga permanente, el encargo salió autocontenido pero sin plazo y sin aviso de inicio antes de lanzar. Esa regla no cambió de sentido respecto de `main`; su cumplimiento queda fuera de este change.
