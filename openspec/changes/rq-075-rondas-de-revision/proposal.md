## Why

RQ-075 (#135). `/revisar-cambio` no dice qué mira una segunda ronda, cuándo parar ni qué hacer con un problema que ya existía. En las revisiones archivadas, las rondas largas (RQ-063, RQ-064 y RQ-071) ya miraban casi siempre solo las correcciones, por costumbre, y aun así llegaron a 6, 6 y 9 secciones: cada arreglo traía hallazgos nuevos de la misma clase. Acotar el alcance no basta; falta una regla para parar.

## What Changes

- **Cuándo hay otra ronda:** solo si las correcciones responden a un hallazgo Alto, Crítico o Medio, a uno de seguridad, o cambian una regla o un comportamiento. Las correcciones delegadas Bajas e Info que no los cambian se verifican con `check`.
- **Qué mira:** todo lo que hay desde la ronda anterior y los hallazgos anteriores; repiten las lentes que la tabla de riesgo pide para lo que tocan las correcciones.
- **Cuándo parar:** si desde la segunda ronda vuelve a aparecer un hallazgo Medio o superior de la misma clase que uno ya corregido, no se corrige otra vez: el dueño decide entre cambiar el enfoque, declarar el límite o seguir.
- **Problemas previos:** lo que ya existía en la base y el diff no empeora se anota aparte, se le muestra al dueño y no bloquea.
- **El hecho del que depende:** cada lente nombra el hecho del que depende que el cambio sea seguro y puede comprobarlo ejecutando, sin crear archivos; si no puede, escribe «sin probar».

Lo que desaparece o se debilita (lo aprueba el dueño):

| Hoy | Cambia a | Reemplazo |
|---|---|---|
| Nada limita una segunda ronda, que puede releer el diff entero (RQ-068 lo hizo tres veces) | Mira solo las correcciones | Puede leer cualquier archivo para juzgar su efecto. Un defecto del diff original que la primera ronda no vio y que las correcciones no tocan queda sin una segunda oportunidad |
| Nada dice cuándo repetir; quien implementa puede pedir otra ronda tras cualquier corrección | Las correcciones Bajas e Info delegadas que no cambian regla ni comportamiento no traen ronda | `npm run check`. Una corrección así que introduzca un defecto no cubierto por un test no se revisa |
| El revisor solo leía el código o corría las comprobaciones del encargo | Puede ejecutar código del diff | Solo del dueño o sus agentes; «sin red ni credenciales» es norma de conducta, no un control |
| El revisor no recibe las conclusiones de quien implementó | En una ronda nueva recibe `review.md` con sus notas | Las trata como afirmaciones que comprueba |
| El informe crudo se guarda sin cambiarlo | Se omite el bloque «Previo reservado» | Queda el aviso sin detalle |
| Un problema previo hallado puede quedar como hallazgo que bloquea | No bloquea | Se anota y se le muestra al dueño |

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `change-review`: rondas, problemas previos y hecho del que depende el cambio.

## Impact

- `skills/revisar-cambio/plantilla-review.md` (reglas) y `SKILL.md` (puntero); `src/content.test.ts`.
- Sin cambios en `METODO.md`, en las definiciones de subagentes ni en permisos.
- Necesidades que toca: seguridad (un agente ejecuta código del diff) e integraciones (reglas y skills para agentes).
