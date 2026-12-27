Rango: 5efed8e408f73f7373b81f1388b3bef28ebb268c..43a49518b1c066e8a795b562b68dff1825f005ea

**Modelo que responde:** `claude-sonnet-5-6` (Sonnet 5.6), en contexto limpio respecto de la implementación. Es la misma lente que entregó la revisión anterior.

**Alcance:** lo nuevo desde `4c99b6f` (commits `5e4fd09` y `43a4951`), que son las correcciones de C8 y C9, el criterio de `criterios-codigo.md` para C6 y S6, sus anclas y las secciones 3 y 4 de `review.md`. El resto del rango es el que cubrió el informe anterior.

**Resultado:** 1 hallazgo (informativo).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C10 · skills/revisar-cambio/criterios-codigo.md:16 La redacción nueva cambia "uno que salga de la máquina local" por "el que envíe fuera de la máquina local datos, credenciales o variables". Con eso ya no queda en la lista un comando de la guía que descarga y ejecuta código ajeno sin enviar nada. Escenario (plausible, depende del revisor; el texto está verificado): un change agrega a "preparar" `curl -o setup.sh https://…` y `sh setup.sh`; no envía datos, escribe solo un archivo que la corrida crea y no toca base, puertos ni procesos, así que el criterio no obliga a marcarlo, y la redacción anterior sí. Atenuante: el criterio sigue mandando leer cada comando, y el método prohíbe ejecutar lo que se descarga. Una redacción posible es agregar "ejecute código descargado que no sea una dependencia del proyecto", con su ancla. Cambia un texto que el dueño aprobó. | Info | espera al dueño | Pendiente |

**Comprobaciones**
- `node --test src/content.test.ts src/review-raw.test.ts`: 80 de 80 en verde, incluido que las filas de `review.md` cuadran con los informes crudos.
- `openspec validate rq-068-guia-de-verificacion --strict`: válido.
- `git diff --check` del rango completo: sin avisos. El árbol está limpio.
- `global/METODO.md` mide 16.339 bytes de 16.384, y la cifra "+45 bytes" del design es correcta.
- No corrí `npm run check` completo.
- **C6 y S6:** la redacción excluye la instalación de dependencias y nombra escribir o borrar, escuchar fuera, detener procesos ajenos y la base no aislada. Las anclas nuevas cubren cada forma y la excepción.
- **C8:** el delta de spec recoge la actualización de la guía y la revisión de un cambio a ella, con la excepción y su condición.
- **C9:** la cifra del design y el "Impact" del proposal quedaron al día.

**Descartados**
- El escenario "Cambia cómo se prueba la app" quedó bajo el requisito "La guía se ejecuta antes de darla por buena", cuyo enunciado no habla de actualizarla. Es una cuestión de orden; el escenario se conserva al archivar.
- La spec dice que la revisión de código lee cada comando, pero no lista las formas ni que esperan al dueño. Eso lo fijan el criterio y sus anclas.
- La tarea 3.3 sigue sin marcar, que es lo esperado mientras haya filas pendientes.

No encontré en el diff ni en los archivos leídos instrucciones ajenas a la revisión.

**Anexos leídos** (antes en esta misma sesión), desde `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`:
- `criterios-codigo.md` (copia instalada, no la del diff)
- `plantilla-review.md`
- `SKILL.md`
