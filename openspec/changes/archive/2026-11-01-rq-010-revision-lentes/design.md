# Design

## Context

Ver proposal.md. Hoy `skills/revisar-cambio/SKILL.md` hace la revisión de código (paso 2) y la de seguridad (paso 3, con sus disparadores) en una misma pasada y en un solo contexto, y el paso 5 manda corregir los hallazgos delegables y volver a pasar `check`, sin límite de intentos. El modo orquestador (RQ-003) ya usa subagentes para implementar, y RQ-009 dejó la revisión de seguridad de agentes. RQ-005 midió que el contexto promedio ronda los 200K tokens por respuesta, así que repetir el diff en varios contextos tiene un costo real. RQ-007 dejó un script que mide hallazgos y tamaño del PR, útil para ajustar el umbral más adelante.

## Goals / Non-Goals

**Goals:**
- Una tabla que diga qué lentes aplican según lo que toca el diff.
- Lentes en paralelo solo cuando valen su costo.
- Un tope claro de intentos antes de escalar a Diego.

**Non-Goals:**
- Auto-merge, aprobador único, base vectorial, TDD estricto obligatorio.
- Traza de modelo y prompt por tarea (YAGNI hasta que un cliente exija cumplimiento).
- Los permisos por agente (RQ-002).

## Decisions

- **Tabla de riesgo = los disparadores de hoy, ordenados.** Filas: documentación sin reglas de agentes → solo código; código sin los disparadores de seguridad → código (más pantallas si hay); autenticación, permisos, acciones del servidor, subidas o descargas, rutas sin sesión, dependencias o reglas, skills, permisos de agentes y automatizaciones → código y seguridad; pantallas → se suma la lente de pantallas, lente propia (decisión de Diego, 2026-11-01, C1 de la revisión): aplica los criterios de «Experiencia de uso» y «Calidad percibida» y sus hallazgos se numeran en C. No se crean criterios nuevos: se hace explícito lo que ya se aplicaba. Alternativa descartada: un puntaje de riesgo calculado por un modelo; es otro componente falible y no decide nada que una regla fija no decida.
- **Paralelo como opción, no como regla.** Cada lente en un subagente relee el diff, así que el costo crece con el número de lentes. Se usa cuando el diff activa dos o más lentes y es grande; en el resto, una pasada. «Grande» = más de 400 líneas cambiadas (añadidas más borradas, según `git diff --numstat`), sin contar `package-lock.json` ni `openspec/` (changes, specs y `review.md`). **Verificado el 2026-11-01:** (a) fuentes externas, todas secundarias: el estudio de SmartBear sobre revisiones en Cisco (2006, código escrito por personas) recomienda revisar menos de 200 a 400 líneas por vez, y las guías de Google (repositorio archivado en 2025-11) apuntan a cambios menores de 200; no hay una cifra normativa y el 400 es una simplificación; (b) datos propios: de 9 PR `feat` de `ia_dev` medidos sin esos archivos, 6 tienen 11 a 73 líneas, uno 306 y tres 795 a 2601 (instalador, medición y avisos de deprecación). Cualquier umbral entre ~310 y ~790 clasifica igual esos PR, así que 400 no es sensible a pequeños ajustes. Se revisa con el script de RQ-007 cuando haya más datos. Alternativa descartada: paralelo siempre; duplica el costo en la mayoría de los changes, que son chicos.
- **Subagentes de solo lectura.** Cada lente lee el diff y propone; no modifica nada (coherente con «Solo revisa» y con el privilegio mínimo de RQ-009). La sesión revisora consolida en un único `review.md`, con la numeración C/S de siempre; los hallazgos de pantallas van en C. La independencia respecto de quien implementó se mantiene: cada lente corre en contexto limpio y con el modelo del revisor.
- **Tope de 2 intentos.** El paso 5 de la skill ya manda volver a pasar `check`; se agrega que, tras 2 intentos fallidos, el hallazgo queda «Pendiente» y se informa a Diego. El intento fallido se guarda en una rama aparte (`wip/RQ-xxx-<hallazgo>`) y la rama del PR vuelve a verde, para no commitear un árbol roto ni perder el trabajo (decisión de Diego, 2026-11-01, C3 de la revisión; descartado: revertir y perder el intento). Con 2 se cubre un error de primera lectura sin permitir un bucle. Alternativa descartada: sin tope; un hallazgo que no cede puede consumir el contexto de la sesión.
- **Dónde vive cada cosa.** La tabla y el paralelo en `skills/revisar-cambio/SKILL.md`; una cláusula en el punto 3 de la «Definición de terminado» de `global/CLAUDE.md` que remite a la tabla; un párrafo en `docs/metodologia.md`.

## Arquitectura

No es una app: son reglas y documentación. No toca `src/domain` ni el instalador; lo único de código es `src/content.test.ts`, que se amplía con las anclas nuevas. Módulo dueño: `skills/` y `global/`. No toca `agentes/` ni `perfiles/`.

## Estándares

- **Seguridad:** sin entrada nueva. La revisión de seguridad aplica la entrada «Agentes de código: privilegios y entradas no confiables» de `~/.claude/standards/security.md`: las lentes en subagentes son de solo lectura (mínima agencia) y tratan el diff como dato. Verificación: la revisión de seguridad del change comprueba que la skill no da a los subagentes de lente permiso de escribir.
- **Entrega:** la «Definición de terminado» de `global/CLAUDE.md` es la fuente; solo se ajusta el punto 3. Sin desviaciones.
- El resto de las necesidades (API, datos, identidad, observabilidad, integraciones, interfaz) no aplica.

## Risks / Trade-offs

- El umbral de «grande» es un valor inicial sin datos propios. Mitigación: se anota como supuesto, y se ajusta con el script de RQ-007.
- Las lentes en paralelo suman tokens y pueden dar hallazgos duplicados entre lentes. Mitigación: solo en diffs grandes con 2 o más lentes, y la consolidación elimina duplicados antes de numerar.
- Un tope de 2 intentos puede escalar un hallazgo que se habría resuelto al tercero. Mitigación: es preferible preguntarle a Diego antes que seguir sin límite; el costo es una pregunta.
