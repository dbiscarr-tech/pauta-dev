# Design

## Context

El modo sin pausas espera la propuesta, el merge y varios hallazgos. `guard.mjs` responde «ask», que sin nadie delante deja la sesión detenida. Ningún repositorio de Diego protege `main` (comprobado el 2026-12-27) y los privados no pueden con el plan gratuito; `oferta-academica`, `security-strategy-tracker-ia` y `travel-operations-platform` usan Vercel, donde un merge a `main` probablemente despliega (sin comprobar). En 30 días hubo unas 1.760 respuestas cortas de aprobación en 5.279 mensajes (conteo por patrones, aproximado).

## Goals / Non-Goals

**Goals:** horas de avance sin esperas de trámite; que nada llegue a `main` sin Diego.

**Non-Goals:** merge a `main`; merge autónomo en otros agentes; ejecutar sesiones programadas o en la nube; impedir a un agente que quiera saltarse el hook.

## Decisions

1. **Merge solo a `integracion`.** Vale igual para todos los proyectos: no depende de protección de ramas, no despliega producción y conserva «el merge a `main` es de Diego». Alternativa descartada: mergear a `main` donde no despliega; exige declarar cada proyecto, excluir rutas sensibles y confiar más en el hook. Cada rama sale de `integracion`, así los requerimientos de la cola se apilan.
2. **El hook comprueba antes de dejar pasar.** Solo la línea literal `gh pr merge <n> --merge --match-head-commit <sha>`, desde la carpeta del proyecto. El hook consulta `gh pr view <n> --json baseRefName,headRefName,headRefOid,isCrossRepository,statusCheckRollup` (plazo propio menor que los 10 s del hook) y exige: base `integracion`, cabeza `feat/` o `fix/` del mismo repositorio, ese SHA, al menos un check y todos exitosos. Cualquier falla de la consulta niega.
3. **Activación por variable de entorno** (`PAUTA_AUTONOMO=1`) puesta al abrir la sesión: un comando del agente no cambia el entorno del proceso ya iniciado. Se descartaron leer la transcripción y un archivo marcador, que el agente puede escribir. El hook niega además cualquier comando que asigne esa variable.
4. **Ask pasa a deny** en el modo, con el motivo «déjalo pendiente y sigue».
5. **Ramas:** el hook deja pasar la línea literal `git push origin origin/main:refs/heads/integracion` (crea o adelanta, sin forzar) y `gh pr create` con `--head integracion` para el PR final. Ese PR lleva los `Closes #N`, porque GitHub solo cierra al llegar a `main`.
6. **Segunda opinión:** subagente `pauta-revisor` (solo lectura), Opus, con el requerimiento, las rutas y las opciones en orden neutro. Se sigue si coincide y la opción es reversible; si no, se aparca. Se usa en dudas técnicas, al declarar que una propuesta no tiene decisiones abiertas y antes de cada merge.
7. **Método en un anexo** (`method-autonomous.md`); `METODO.md` solo lo nombra.

**A comprobar primero (tarea 1.1):** si el clasificador del modo `auto` de Claude Code frena el merge aunque el hook lo deje pasar, y si hace falta que el hook responda «allow». Si no se puede sin desactivar protecciones, el change vuelve a Diego.

## Arquitectura

Contenido y hook instalado; no toca `src/domain/`.

## Estándares

- «Agentes de código: privilegios y entradas no confiables» (`standards/security.md`): desviación acotada (merge del agente a una rama que no es `main`, en un modo que abre Diego). Se actualiza la entrada.
- «Un comando por acción»: se mantiene.

## Risks / Trade-offs

- [El agente decide si «hay opciones» y puede equivocarse seguro de sí] → lista fija, segunda opinión y revisión de Diego en el PR final.
- [El PR final acumula horas de cambios y es difícil de revisar] → un merge por requerimiento y resumen con las decisiones.
- [La variable sigue activa tras `/clear` o `/compact`] → sin cola en un mensaje propio el agente no está en modo; el hook solo conoce la variable. Límite declarado.
- [Un check débil o modificado por el propio PR da verde] → la revisión y el PR final; límite declarado.
- [Las previews de una rama pueden usar la base de producción] → cada proyecto lo revisa antes de usar el modo.
- [Puede saltarse escribiendo un script o los ajustes] → igual que hoy: el hook no es una barrera de seguridad.
- [Más tokens por las segundas opiniones] → solo en dudas y antes del merge.

## Migration Plan

`ia_dev setup` en cada carpeta de configuración; en cada proyecto, agregar `integracion` al `pull_request` del CI. Sin la variable nada cambia en el hook.
