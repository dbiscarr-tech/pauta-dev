# Plantilla de `review.md`

Anexo de `/revisar-cambio` (paso 4). Las «Reglas», la tabla de riesgo y el cierre están en `SKILL.md`.

```markdown
# Revisiones de <RQ-xxx>

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## <n>. Revisión de código | Revisión de seguridad

- **Quién:** <agente> (modelo que respondió en esta lente: `<modelo>`), <AAAA-MM-DD>, sobre `<base>...<commit>`.
- **Independiente:** sí (contexto limpio; en la de seguridad, además, otro modelo) | parcial (solo seguridad: contexto limpio y el mismo modelo) | no (misma sesión que implementó).
- **Modo sin pausas:** activado por el dueño (solo si lo está).
- **Implementó:** <agente> (modelo `<modelo>`), según los `Co-Authored-By` de los commits del rango; en modo orquestador, según el modelo que la sesión anotó en la evidencia de cada tarea de `tasks.md` (los commits llevan el de la sesión); «sin dato» si no lo dicen.
- **Alcance:** qué archivos y qué preguntas se revisaron.
- **Anexos leídos:** los que nombró la lente (lo declara ella; no es prueba).
- **Resultado:** <n> hallazgos (<altos/medios/bajos/informativos>), o «sin hallazgos» con lo que se comprobó.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · <archivo:línea> <qué falla, en una frase>. Escenario: <entrada o estado → resultado> | Alta, Media, Baja o Info | delegable o espera al dueño | Pendiente |

- **Hecho del que depende:** <el hecho>; comprobado con `<orden>` → <resultado>, o «sin probar» y por qué.
- **Previos:** lo que ya existía y el diff no empeora, con su severidad, o «ninguno».
- **Descartados:** lo que se miró y no es un problema, y por qué.
```

Numerar los hallazgos con una letra por revisión (C de código, S de seguridad) para citarlos después. Severidad: **Crítica**, daño grave o masivo, como pérdida de datos o acceso de terceros a información ajena (se trata como Alta en el flujo); **Alta**, se pierde o expone información, o se salta un permiso; **Media**, resultado incorrecto en un flujo normal; **Baja**, un borde poco probable o sin daño; **Info**, una mejora sin error.

## Antes de escribir la sección
Valen para las dos lentes y para la sesión.

- **Problemas previos.** Lo que ya existía en la base (siempre la del rango completo del change, también en rondas siguientes: un defecto del change que una ronda anterior no vio es un hallazgo) y el diff no empeora ni hace alcanzable no es un hallazgo del change ni lo bloquea: va en «Previos», con su severidad, y se le muestra al dueño en el chat y en el PR. En un repositorio público, el detalle de uno de seguridad va solo en la conversación: la lente lo devuelve en un bloque aparte, «Previo reservado», que la sesión no guarda en `review-raw/` ni pone en el PR; ahí y en `review.md` queda solo el aviso («1 previo de seguridad, <severidad>, mostrado al dueño»).
- **El hecho del que depende.** Cada lente nombra el hecho del que depende que el cambio sea correcto o seguro y puede comprobarlo ejecutando: los tests del proyecto que nombre el encargo (su salida de compilación no cuenta como crear archivos) o código dado en la orden misma (`node -e` o la entrada estándar), sin crear archivos, sin red ni credenciales y con datos inventados. Anota el hecho, la orden y el resultado. No ejecuta un diff de terceros (que no escribieron el dueño ni sus agentes; lo dice el encargo, y sin ese dato o con duda no se ejecuta) ni uno que cambia dependencias o scripts de instalación, ni uno que cambia los scripts de `package.json` o la configuración de tests sin haberlos leído antes. Sin ejecución, escribe «sin probar». Límite: «sin red ni credenciales» es norma de conducta; la shell las conserva y los tests pueden cargar archivos de entorno.

## Rondas
- **Cuándo hay otra.** Tras corregir, una lente se repite si se corrigió un hallazgo suyo Alto, Crítico o Medio, uno de seguridad, o algo que cambia una regla o un comportamiento. Si solo se corrigieron hallazgos de código Bajos e Info delegados que no cambian ninguna de las dos cosas, no hay ronda y basta `npm run check`. Cuando la hay, repiten las lentes que la tabla de riesgo pide para lo que tocan las correcciones, además de la que halló el defecto; ante la duda, hay ronda.
- **Qué mira.** La ronda nueva revisa las correcciones desde la ronda anterior y los hallazgos anteriores; puede leer lo que necesite para juzgar su efecto. Su encargo lleva el `review.md`: es la excepción a no llevar las conclusiones de quien implementó, y sus notas de decisión son afirmaciones que la lente comprueba. El rango de las correcciones lo calcula la lente, no la sesión: desde la cabeza de la última sección de esa lente hasta `HEAD`, todo lo que haya, sean o no correcciones; una lente sin sección anterior revisa el rango completo. La sección anota el rango completo como las demás y, en «Alcance», el de las correcciones.
- **Cuándo parar.** Desde la segunda ronda, un hallazgo Medio o superior de la misma clase que uno ya corregido en el change (mismo mecanismo o supuesto) se marca en su fila («repite S1») y queda «espera al dueño»: no se corrige sin su decisión, tampoco en modo sin pausas ni si era delegable. Se le dice qué se repite y que pueden quedar defectos así sin hallar, y decide: cambiar el enfoque, declarar el límite o seguir.
