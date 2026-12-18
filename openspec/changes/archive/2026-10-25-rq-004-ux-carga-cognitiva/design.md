## Context

El catálogo de `standards/ui.md` fija patrones (listado, detalle, formularios, confirmaciones) y el paso 4 de la «Definición de terminado» pide probar flujo, permisos y vista móvil. Falta el análisis previo de usuario, tarea y carga cognitiva. El patrón ya existe para los estándares: sección en `design.md` («Estándares») + skill que investiga y recomienda (`/evaluar-estandares`) + decisión de Diego. Ver proposal.md - Why.

## Goals / Non-Goals

**Goals:**
- Que el análisis de uso ocurra antes de diseñar y se verifique al probar la app.
- Reutilizar el patrón de `/evaluar-estandares` y la estructura de `revisar-cambio`; nada de maquinaria nueva.

**Non-Goals:**
- Investigación con usuarios reales, pruebas de usabilidad formales, métricas cuantitativas.
- Exigir el análisis en changes sin pantallas.

## Decisions

- **Sección en `design.md`, no documento aparte:** la regla `design` de `openspec/config.yaml` agrega «Experiencia de uso» para changes con pantallas, al lado de «Pantallas». El `proposal.md` nombra usuario y tarea en una línea.
- **Estándar en el catálogo de `ui.md`:** entrada «Experiencia de uso y carga cognitiva» con el formato de `standards/README.md` (estado adoptado, cuándo se exige: changes con pantallas, verificación: prueba en la app). Referencias: ISO 9241-210 y 9241-11, heurísticas de Nielsen, WCAG 2.2 (3.3.7, 3.3.8, 3.2.6). Los enlaces y fechas los confirma la tarea de redacción.
- **Skill `/analizar-ux` opcional:** se usa cuando el análisis no es obvio; el agente puede escribir la sección sin ella si el estándar basta. Es solo lectura y entrega en el chat, igual que `/evaluar-estandares`.
- **Verificación sin herramientas nuevas:** contar pasos y decisiones al probar en la app y anotarlo en la evidencia. Las diferencias son hallazgos Media o Baja en `/revisar-cambio`, delegables salvo que exijan elegir un comportamiento.
- **Estándares:** interfaz → el catálogo de `ui.md` con esta entrada; entrega → `global/CLAUDE.md` (paso 4) y `docs/metodologia.md`.

## Arquitectura

No hay código de dominio nuevo: el cambio es contenido (Markdown, JSON de perfiles) y una skill. El instalador no cambia y `src/architecture.test.ts` no se ve afectado.

## Estándares

- **Interfaz:** se adopta la entrada nueva «Experiencia de uso y carga cognitiva» de `standards/ui.md` (verificación: prueba en la app y `/revisar-cambio`).
- **Entrega:** paso 4 de la «Definición de terminado» (`global/CLAUDE.md`) y `docs/metodologia.md`.
- **Reglas y skills para agentes:** `/analizar-ux` sigue Agent Skills (`integrations.md`); `src/content.test.ts` lo verifica.

## Risks / Trade-offs

- Burocracia en cambios chicos → se limita a changes con pantallas y sin pantallas la sección no se incluye.
- Criterios subjetivos de UX → se anclan en heurísticas y WCAG nombradas, y en conteos medibles (pasos, decisiones).
- Copias en `~/.claude` desactualizadas → se corrige con `ia_dev setup` tras el merge.
