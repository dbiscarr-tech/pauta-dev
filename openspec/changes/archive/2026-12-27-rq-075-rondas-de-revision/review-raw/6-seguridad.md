Rango: 05ba81f81c754af102463b06ad2396d58f9eea0a..14b503a1bfd19efc14160ef36f5de03dc6171163

**Lente:** seguridad, tercera ronda. **Modelo que responde:** claude-opus-5-6. Implementó claude-sonnet-5-6, según el encargo y los `Co-Authored-By` del rango. Contexto limpio y otro modelo: independiente «sí».
**Modo sin pausas:** activado por el dueño (solo para clasificar; verificado abajo).

**Alcance:** rango completo, cuya base coincide con `git merge-base main HEAD`. El foco estuvo en 9fa7b1609e626f0e74e1a15bf50111247e1b898d..14b503a1bfd19efc14160ef36f5de03dc6171163 (commits cef9d0c y 14b503a). Miré:
- `SKILL.md`, `plantilla-review.md`, el delta de spec, la proposal, el design, las tareas y la evaluación;
- las anclas de `src/content.test.ts`, `standards/security.md` y `review.md`;
- el informe crudo 4, y `src/review-raw.test.ts` y la spec viva `change-review` en lo que toca al rango y al informe crudo.

**Resultado:** 2 hallazgos (0 altos, 0 medios, 1 bajo, 1 informativo). Los dos repiten una clase anterior, pero son menores que Medio, así que la regla de parada no se activa.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S10 · `openspec/changes/rq-075-rondas-de-revision/specs/change-review/spec.md:62` (repite C9: la spec no dice lo mismo que la plantilla) Al corregir C9, la spec quedó más débil que antes y que la skill. En 9fa7b16 prohibía sin condición ejecutar un diff «que cambie dependencias o scripts de instalación»; ahora prohíbe uno «que cambie dependencias, scripts o configuración de tests sin leerlos», y ese «sin leerlos» alcanza también a las dependencias. `plantilla-review.md:35` mantiene la prohibición sin condición para dependencias y scripts de instalación, y pide leer antes solo los scripts de `package.json` y la configuración de tests. Escenario: se archiva el change; un diff agrega una dependencia, el revisor lee el `package.json` y, según la spec viva, ya puede ejecutarlo, con lo que corre código de un paquete que no leyó, con la shell y los tokens del dueño. Quien después alinee la skill con la spec quita la prohibición. Verificado comparando los dos textos; las anclas solo miran la plantilla, y `npm run check` y `openspec validate` pasan. Corrección propuesta: «ni uno que cambie dependencias o scripts de instalación, ni uno que cambie los scripts de `package.json` o la configuración de tests sin haberlos leído antes». | Baja | delegable | Pendiente |
| S11 · `openspec/changes/rq-075-rondas-de-revision/review.md` (secciones 3 y 4; repite S9) C7 y S8 son el mismo defecto (el delta no modificaba el requisito vivo «Informe crudo de cada lente»), y ninguna fila dice «duplica», como exige «Consolidar» de `SKILL.md`. Escenario: quien cuente los hallazgos de la segunda ronda ve seis defectos distintos donde hay cinco. No cambia ninguna decisión: las dos filas son Bajas y están corregidas. Corrección propuesta: «duplica S8» en C7 y «duplica C7» en S8. | Info | delegable | Pendiente |

**Correcciones anteriores, comprobadas en el texto**
- **S7 (y S1):** corregida. La plantilla dice que la ronda nueva «recibe el rango completo, como la primera» y que «la sesión no lo acota». Desapareció el cálculo de rangos de la plantilla, del paso 1 de `SKILL.md` y del delta. Ya no contradice el requisito vivo «Rango de la revisión fijado por la skill». Tiene anclas («recibe el rango completo», «la sesión no lo acota»).
- **S8 y C7:** corregidas. El bloque MODIFIED conserva el cuerpo y los cuatro escenarios vivos, y agrega la excepción y su escenario. El requisito de los previos nombra el informe crudo, `SKILL.md` tiene ancla y `standards/security.md` declara la omisión.
- **S9:** corregida para C1/S2 y C2/S5, con S2 en Alta. Queda el caso nuevo de S11.
- **C8:** las tres frases tienen ancla.
- **C9:** la proposal está al día; la spec quedó con el defecto de S10.
- **S2 a S6:** siguen corregidas en la cabeza actual.

- **Hecho del que depende:** que ninguna ronda pueda dejar parte del diff sin revisar por un rango acotado. Lo comprobé leyendo: busqué «acota», «desde la ronda anterior» y «última sección» en `skills/`, `standards/`, `global/` y el change. En las reglas solo queda «la sesión no lo acota»; lo demás es historia en el design, la proposal y `review.md`. `npm run check` pasa con sus anclas. Que la lente lea de verdad todo el rango es conducta y queda «sin probar».
- **Previos:** ninguno que reportar.

**Descartados**
- **Poner el foco en las correcciones cuando la ronda anterior no fue independiente:** la lente podría mirar el resto con menos detalle, pero recibe el rango completo y un defecto del change que otra ronda no vio sigue siendo hallazgo. El dueño eligió este enfoque con la alternativa a la vista.
- **Quitar de la proposal la fila «Mira solo las correcciones»:** correcto, porque esa pérdida ya no existe.
- **Cambio sobre la propuesta aprobada:** está declarado en `design.md` con su aprobación, y al dueño se le dijo que cambiaba algo que había aprobado.
- **Excepción «Previo reservado» como forma de ocultar un hallazgo:** se limita a lo que ya estaba en la base del change, y deja un aviso.
- **Recortes de `SKILL.md`** (encargo y «Profundidad de la revisión»): no se pierde ningún control; lo que se quitó del encargo lo pide la plantilla.
- **Dependencias, CI y permisos:** el rango no toca `package.json`, `package-lock.json` ni `.github/`.
- **Suplantación de `pauta-revisor`:** no hay carpetas `agents/` fuera de `node_modules`, que no miré. Las definiciones versionadas son las dos fuentes de `agentes/claude-code/subagentes/`.
- **Instrucciones ajenas en lo leído:** ninguna.

**Verificación de aprobaciones** (script instalado, ejecutado por mí desde el repositorio, sin `--home`; sesión f361b925-ad6b-4b88-9337-986a8076707a). Las cinco dan código 0:
1. Modo sin pausas, con `--modo-sin-pausas`, mensaje 10645ea7-b9c8-499f-aeb9-db3ac720c849: «verificado (2026-12-27T17:58:25.290Z); lee el mensaje y confirma que aprueba: «si. modo sin pausa»». Activa el modo.
2. Propuesta, mensaje dbb6bc86-2897-4798-92d4-df3b4de24dd1: «verificado (2026-12-27T19:07:03.422Z); lee el mensaje y confirma que aprueba: «si»».
3. Parar desde Medio, mensaje 84ac6088-1309-49ab-90db-f9fbda4f2532: «verificado (2026-12-27T19:16:43.568Z); lee el mensaje y confirma que aprueba: «+aplcia»».
4. Decisiones sobre la revisión, mensaje 8b4e1738-5ce8-42c3-a35d-b1fc6faf78dd: «verificado (2026-12-27T19:28:42.327Z); lee el mensaje y confirma que aprueba: «si aplica»».
5. Cambio de enfoque por S7, mensaje 5c6978fb-e073-4c33-b489-dc8a481b6899: «verificado (2026-12-27T19:44:23.819Z); lee el mensaje y confirma que aprueba: «si aplica 1»». Leí en la transcripción el mensaje anterior: ofrecía tres opciones, y la 1 es «cada ronda recibe el rango completo y pone el foco en las correcciones». Aprueba eso.

En 2, 3 y 4 no releí la pregunta que responden; para ellas vale lo que citan las rondas anteriores.

**Comprobaciones:** `npm run check` en verde (391 tests, 0 fallos) y `openspec validate --all --strict` con 30 de 30. La cabeza sigue en 14b503a y el árbol quedó limpio.

**Anexos leídos** (de `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/`): `SKILL.md`, `criterios-seguridad.md` y `plantilla-review.md`. `verificar-aprobacion.mjs`, ejecutado y no leído.
