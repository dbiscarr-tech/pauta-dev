## Enfoque
Un sub-punto «Delegation» bajo «Orchestrator mode» en `global/METODO.md`. Sin código nuevo, skill ni script de vigilancia: el plazo y los avisos son conducta de la sesión.

| Regla | Texto que debe quedar |
|---|---|
| Herramientas según el rol | Investigar y analizar: solo lectura (agente de solo lectura donde exista), salvo el informe de su skill. Revisar: solo escribe `review.md`. Implementar (incluye documentar): su rama o árbol de trabajo, sin commitear, publicar ni credenciales de producción |
| Plazo y avisos | Cada encargo dice cómo se sabe que terminó y cuánto debería tardar. Se avisa inicio, bloqueo y término; pasado el plazo, la sesión revisa y decide esperar, redirigir o detener |
| Avance breve | Unas 100 palabras, con el detalle en archivos. No acorta las revisiones ni las decisiones que esperan al dueño |
| Paralelo | Investigar sí. Implementar solo tareas independientes, con archivos distintos y un árbol por subagente; la sesión integra, verifica y commitea de a una tarea |
| Un nivel | Un subagente no lanza otros, salvo la revisión por lentes de `/revisar-cambio` |

## Límite
Las herramientas según el rol son una instrucción del encargo: no las impone un permiso técnico.

## Estándares
Seguridad: «Agentes de código» de `standards/security.md` (mínimo privilegio y texto externo). Entrega: gate de «metodología o contenido».

## Arquitectura
Solo contenido; el instalador no cambia.
