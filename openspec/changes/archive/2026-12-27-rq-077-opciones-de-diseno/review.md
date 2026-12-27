# Revisiones de RQ-077

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** agente revisor de Claude Code (modelo que respondió en esta lente: `claude-sonnet-5-6`), 2026-12-27, sobre `4b929501676627202207b726aa9ca7367de0a872...a8e69c33638f4fdcd4b4c29dd713ba1cdca450fb`.
- **Independiente:** sí (contexto limpio).
- **Modo sin pausas:** activado por el dueño.
- **Implementó:** Claude Code. Modelo `claude-sonnet-5-6`, según los `Co-Authored-By` del rango (dato que completó la sesión).
- **Alcance:**
  - Archivos: el informe `docs/evaluacion-opciones-diseno.md`, los artefactos de `openspec/changes/rq-077-opciones-de-diseno/` y la fila RQ-077 de `docs/REQUIREMENTS.md`.
  - Contraste con los datos y scripts de `lab-orquestacion/rq-077/` y con los criterios del design.
  - Que el diseño de la prueba descrito sea el que se corrió.
  - Si el diff pedía revisión de seguridad: no. Es documentación que no es regla, skill ni permiso.
- **Anexos leídos:** `criterios-codigo.md` y `plantilla-review.md`.
- **Resultado:** 1 hallazgo (0 altos, 0 medios, 1 bajo, 0 informativos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · docs/evaluacion-opciones-diseno.md:24 afirma «Las restricciones no suman opciones: C no supera a A», pero los datos no pueden mostrarlo: A sacó 3 de 3 en sus 12 juicios, así que C no podía superarlo. La sección «Límites» del mismo informe dice que la medida «no distingue entre ellas». Escenario: quien lea solo «Resultado» concluye que pedir restricciones no sirve, cuando la prueba no lo pudo medir. Además, en «alcanza lo adoptado» C sacó 12 de 12 y A 10 de 12 (diferencia concentrada en RQ-065, sin conclusión firme con 2 repeticiones). La decisión del criterio 2 no cambia | Baja | delegable | Corregido (delegado): el informe dice que la medida no permite saber si las restricciones suman |

- **Hecho del que depende:** las cifras del informe salen de los datos crudos y los criterios aplicados a ellas dan las conclusiones escritas. Comprobado:
  - Con `python3 -I -B analizar.py`:
    - medias A 3,00, C 2,92 y B 2,17;
    - «alcanza» 10, 12 y 6 de 12;
    - por caso, iguales a la tabla;
    - costos 0,73, 0,89 y 1,99 USD, juez 0,44 y total 4,04.
  - B cuesta 2,7 veces lo que A.
  - En RQ-065, A alcanzó lo adoptado en los dos juicios de la repetición 1 y en ninguno de la repetición 2. La ambigüedad del criterio 3 que describe el informe es real.
  - Con `npm run check`: 400 tests, 0 fallos, y el build corrió.
  - Con `openspec validate --all --strict`: 31 de 31.
- **Previos:** ninguno.
- **Descartados:**
  - **Diseño corrido:** fueron 30 generaciones con `claude-sonnet-5-6` y 6 juicios con `claude-opus-5-6`, todas `success` y sin errores de herramienta. Cada terna A y C trae 3 opciones y cada sesión B trae 1.
  - **Anonimato del juez:** ninguna salida trae preámbulo antes de «### Opción», así que el recorte aplicado a la terna B ya unida no dejó texto que delate el brazo. El orden salió barajado y distinto entre las dos pasadas.
  - **Copias:** no tienen `docs/REQUIREMENTS.md` ni el change propuesto (`openspec/changes/` solo trae `archive`). Las sesiones de RQ-065 leyeron `docs/evaluacion-comportamiento.md`, que es anterior a la propuesta y trae la medición, no la solución adoptada.
  - **Criterios fijados antes:** el commit `bfd02b8` es de las 17:58:39 y la primera salida es de las 18:00. El diff posterior del design solo agrega «Resultado y decisión del dueño».
  - **Filas RQ-055, RQ-065 y RQ-067 de la tabla:** no tienen rótulo propio, pero el «de 4» y su lugar bajo «alcanza lo adoptado» permiten leerlas.
  - **«Subagentes separados» frente a «tres sesiones separadas»:** el design define las sesiones como lo que haría la skill, y la tabla lo dice.
  - **Tareas de cierre y estado ✅:** las tareas sin marcar no cuentan.

Verificación tras corregir: `npm run check` en verde. Sin otra ronda: un hallazgo de código Bajo delegado que no cambia reglas ni comportamiento.

Revisión de seguridad: no la pide la tabla de riesgo (solo documentación y artefactos del change).
