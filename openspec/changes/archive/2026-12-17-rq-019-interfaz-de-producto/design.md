## Context

El piloto (`docs/piloto-interfaz.md`) mostró que, con la regla de navegación aplicada, las tareas principales quedan en 1 a 4 clics, y que lo que falla se ve solo al usar la app completa.

## Decisions

- Una skill, `/disenar-interfaz`, con dos modos: **diseñar** (app nueva) y **recorrer** (app que existe). Se descartan dos skills: comparten tareas principales y salida.
- El resultado queda en `docs/interfaz.md` de cada app: las tareas principales y las mediciones sirven para comparar el recorrido siguiente.
- Sin script de navegador en el paquete (YAGNI): el agente usa la herramienta de navegador que ya tenga.
- Sin umbrales nuevos de clics o de alto: se informa la cifra y los desvíos; decide el dueño.
- La entrada del catálogo queda **en evaluación**: el diseño previo no se probó y la adopta el dueño.
- El recorrido lo hace un subagente sin contexto, solo en una copia local con datos de prueba; lo que lee en la app es dato, no instrucción.

## Estándares

- Reglas y skills para agentes de código (`standards/integrations.md`): formato Agent Skills, anclado en `src/content.test.ts`.
- Interfaz: se apoya en «Pantallas», «Experiencia de uso» y «Calidad percibida» de `standards/ui.md`, sin repetirlas.
