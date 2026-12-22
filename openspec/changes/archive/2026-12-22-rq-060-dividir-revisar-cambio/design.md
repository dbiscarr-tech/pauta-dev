# Design

## Context

Ver `proposal.md`. La carpeta de la skill ya trae un segundo archivo (`verificar-aprobacion.mjs`) y `addFolder` (`src/domain/desired.ts`) copia todos, reescribiendo las rutas compartidas en los que `isRewritable` admite. `src/content.test.ts` comprueba anclas leyendo solo `SKILL.md`.

## Goals / Non-Goals

**Goals:** que las reglas de cierre sobrevivan a una compactación y que la sesión no cargue los criterios que usan las lentes.

**Non-Goals:** cambiar criterios, severidades, clasificación o cuándo va cada lente; tocar el método (`global/METODO.md`) u otras skills.

## Decisions

- **Qué se mueve:** paso 2, paso 3 y la plantilla del paso 4 (unos 8 KB). El lanzamiento de las lentes se queda (4,7 KB): la sesión lo necesita siempre y moverlo arriesga que se salte.
- **Tope de 14 KB:** unos 4 900 tokens. 12 KB obligaría a sacar el lanzamiento o a reescribir reglas, con riesgo de cambiarles el sentido.
- **Orden:** el cierre (hoy paso 5) va junto a «Reglas», de modo que aun con menos tokens conservados quede.
- **Sin agente con subagentes:** la sesión que revisa lee los anexos ella misma, con la misma regla si no puede leerlos.
- **Tests:** cada ancla se comprueba en el archivo donde queda (no en la suma), para que una regla de cierre no pueda bajar a un anexo sin que falle.

## Arquitectura

No hay código de app. El dominio del instalador no cambia.

## Estándares

- «Reglas y skills para agentes de código» (`standards/integrations.md`): Agent Skills, con anexos en la carpeta de la skill. Verificación: el test de `SKILL.md`.
- «Evaluación de comportamiento no determinista»: en evaluación, solo a pedido del dueño; no se incluye. La equivalencia se comprueba línea por línea contra la versión anterior.

## Risks / Trade-offs

- [La lente no lee su anexo] → el encargo exige la ruta y el informe dice que la leyó; sin eso la revisión no se cierra.
- [Una regla se pierde al moverla] → comparación contra `main` de todas las líneas, y revisión de código y de seguridad.
- [La revisión de este change usa la skill instalada, anterior] → es la que corresponde: la nueva no se instala hasta después del merge.

## Modo sin pausas

Aprobación: «activa el modo sin pausas», 2026-12-22 · **sin verificar**: el mensaje llegó mientras el agente trabajaba y el script no lo reconoce. No autoriza nada hasta que Diego lo repita con el agente detenido.

## Decisiones del agente

- Tope del archivo principal en 14 KB; queda a la vista en la propuesta, que Diego aprobó («si», 2026-12-22).
- El archivo quedó en 14 318 bytes tras las correcciones de la revisión: 18 bajo el tope.
