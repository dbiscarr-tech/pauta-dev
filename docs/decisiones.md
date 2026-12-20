# Decisiones

## Dónde sigue el desarrollo (RQ-024, 2026-12-17)

El desarrollo sigue en el repositorio público `dbiscarr-tech/pauta-dev`: sus issues, PR y tablero. `ia_dev` queda privado y se archiva; conserva el historial, los issues y los PR anteriores (RQ-012).

## Tope de reintentos (RQ-040, 2026-12-20)

Tras unos 3 intentos fallidos sobre el mismo paso (el comando o job completo, no el mensaje), el agente se detiene e informa. Es una regla de conducta, sin control técnico. El rojo esperado no cuenta, cambiar a un modelo más capaz no reinicia la cuenta y actualizar un test porque cambió lo pedido no es debilitarlo. Omitir un control exige la aprobación del dueño. RQ-042 recortó después el conteo tras `/clear`, la delegación al implementador y el registro de los intentos en `tasks.md`.

## Descartar «la autorización vale solo en su propio mensaje» (RQ-041, 2026-12-20)

Se descartó antes de aplicarlo: agregaba una regla general sobre algo que las reglas existentes ya dicen. Con él se descartó también la propuesta #54. Ver `docs/evaluacion-simplificacion.md`.

## Simplificar el método (RQ-042, 2026-12-20)

Se recortan «Stuck checks», «Automatic mode» y «Proof of concept» para dejar más margen al agente, manteniendo la confirmación en lo riesgoso o irreversible. Se adoptó el texto corto porque, en 8 casos con 3 corridas por brazo, no quedó por debajo del largo en ninguno. Tras la revisión se restauraron las protecciones que el primer recorte quitaba sin declararlo. `METODO.md` pasó de 4.063 a 3.650 palabras (10 % menos).

## Escaneo de secretos en el CI (RQ-043, 2026-12-20)

Se usa Betterleaks 2.0.3, con binario por versión y SHA-256 escritos en el workflow, sobre todo el historial y con la salida censurada. Gitleaks ya solo recibe parches, TruffleHog tiene una licencia más restrictiva y envía credenciales al proveedor para verificarlas, y el escaneo de GitHub es de pago en repositorios privados. Es un control parcial: detecta por patrones y actúa después del push, así que un secreto expuesto se revoca. Las excepciones las aprueba el dueño.

## Descartar un criterio de lógica duplicada en la revisión (RQ-044, 2026-12-20)

Se descartó tras medir: `/revisar-cambio` ya detecta un duplicado sembrado (3 de 3) y no inventó duplicados en el control. Un caso de control, con reglas parecidas, quedó sin pasar (1 de 3) y se corregiría al reabrir. Un criterio nuevo agregaría texto sin corregir una falla. Se reabre si una revisión real deja pasar un duplicado. Resultado en `docs/evaluacion-comportamiento.md`, sección «Duplicación en el diff».

## Descartar «cada escenario de una spec con su comprobación» (RQ-045, 2026-12-20)

Se descartó tras medir: 63 de 70 escenarios de 6 changes archivados ya tienen una comprobación identificable (90,0 %), y la revisión actual señala un escenario sin test en 3 de 3 corridas sin inventarlo en el control. Se reabre si una revisión real deja pasar un escenario sin comprobación. Resultado en `docs/evaluacion-comportamiento.md`, sección «Cada escenario con su comprobación».

## Menos interacción con el dueño (RQ-046, 2026-12-20)

Casi todas las 99 confirmaciones medidas venían del hook por encadenar `git push` o `gh` con otros comandos. Se decide una regla de conducta, una acción por comando, y un aviso de sesión larga a unas 100 llamadas a herramientas; limpiar la sesión lo decide el dueño. No se amplía el hook, porque aprobar un push encadenado permite que lo anterior de la línea cambie el destino, ni se dejan pasar los `gh` de escritura. Cuando el cuerpo va con `--body-file`, el agente lo muestra en la conversación antes de publicar. La medición del efecto es RQ-047.

## El agente no pregunta lo de trámite (RQ-048, 2026-12-20)

De 139 turnos que cerraron con una pregunta, unas 85 eran de trámite. `METODO.md` lista lo que se hace sin preguntar (abrir el PR, subir la rama de trabajo, lanzar la revisión, borrar ramas fusionadas y preparar el siguiente paso) y el agente cierra con «sigo con X salvo que digas otra cosa». Las esperas del método, la producción y el hook no cambian. Las validaciones de solo lectura se hacen sin preguntar, acotadas a los recursos de la tarea. La revisión de seguridad sin contexto limpio sigue pidiendo la aprobación del dueño. Borrar ramas fusionadas es un supuesto que el dueño puede quitar.
