# Design

## Context

El modo sin pausas espera la propuesta, el merge y varios hallazgos. `guard.mjs` responde «ask», que sin nadie delante deja la sesión detenida. Ningún repositorio de Diego protege `main` (comprobado el 2026-12-27) y los privados no pueden con el plan gratuito; `oferta-academica`, `security-strategy-tracker-ia` y `travel-operations-platform` usan Vercel, donde un merge a `main` probablemente despliega (sin comprobar). En 30 días hubo unas 1.760 respuestas cortas de aprobación en 5.279 mensajes (conteo por patrones, aproximado).

## Goals / Non-Goals

**Goals:** horas de avance sin esperas de trámite; que nada llegue a `main` sin Diego.

**Non-Goals:** merge a `main`; merge autónomo en otros agentes; ejecutar sesiones programadas o en la nube; impedir a un agente que quiera saltarse el hook.

## Decisions

0. **`main` protegida es requisito** (tras la quinta revisión): el hook lee líneas y siempre se puede saltar; sin ella el modo no mergea. Frena el push directo y el forzado, no un merge ni un cambio de la protección con el token del dueño (S21). En privados requiere un plan de pago.
1. **Merge solo a `integracion`.** Vale igual para todos los proyectos: no despliega producción y conserva «el merge a `main` es de Diego». Alternativa descartada: mergear a `main` donde no despliega; exige declarar cada proyecto, excluir rutas sensibles y confiar más en el hook. Cada rama sale de `integracion`, así los requerimientos de la cola se apilan.
2. **El hook comprueba antes de dejar pasar.** Solo la línea literal `gh pr merge <n> --merge --match-head-commit <sha>`, desde la carpeta del proyecto. El hook consulta `gh pr view <n> --json baseRefName,headRefName,headRefOid,isCrossRepository,reviewDecision,latestReviews,statusCheckRollup` (plazo propio menor que los 10 s del hook) y exige: base `integracion`, cabeza `feat/` o `fix/` del mismo repositorio, ese SHA, el job `check` y todos los checks exitosos, sin cambios pedidos. Cualquier falla de la consulta niega.
3. **Activación por variable de entorno** (`PAUTA_AUTONOMO=1`) puesta al abrir la sesión: un comando del agente no cambia el entorno del proceso ya iniciado. Se descartaron leer la transcripción y un archivo marcador, que el agente puede escribir. El hook niega además cualquier comando que asigne esa variable.
4. **Ask pasa a deny** en el modo, con el motivo «déjalo pendiente y sigue».
5. **Ramas:** el hook deja pasar la línea literal `git push origin refs/remotes/origin/main:refs/heads/integracion` (crea o adelanta, sin forzar; el hook compara ese ref con `git ls-remote`) y `gh pr create` con `--head integracion` para el PR final. Ese PR lleva los `Closes #N`, porque GitHub solo cierra al llegar a `main`.
6. **Segunda opinión:** subagente `pauta-revisor` (solo lectura), Opus, con el requerimiento, las rutas y las opciones en orden neutro. Se sigue si coincide y la opción es reversible; si no, se aparca. Se usa en dudas técnicas, al declarar que una propuesta no tiene decisiones abiertas y antes de cada merge.
7. **Método en un anexo** (`method-autonomous.md`); `METODO.md` solo lo nombra.

**A comprobar primero (tarea 1.1):** si el clasificador del modo `auto` de Claude Code frena el merge aunque el hook lo deje pasar, y si hace falta que el hook responda «allow». Si no se puede sin desactivar protecciones, el change vuelve a Diego.

**Hallazgo (2026-12-27, `claude auto-mode defaults`, 2.1.358):** la regla «Merge Without Review» del clasificador frena mergear un PR sin aprobación humana y se levanta cuando un mensaje del dueño lo nombra. El mensaje que activa el modo DEBE decir que el agente mergea a `integracion` sin revisión humana, y el anexo lo explica. El hook no responde «allow»: no se salta el clasificador. Falta probarlo en una sesión real (tarea 4.3).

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
- [`git config` por otra vía (archivo editado) cambia el destino del push] → el hook no es una barrera; proteger `main` en GitHub donde se pueda.
- [Más tokens por las segundas opiniones] → solo en dudas y antes del merge.

## Migration Plan

`ia_dev setup` en cada carpeta de configuración; en cada proyecto, agregar `integracion` al `pull_request` del CI. Sin la variable nada cambia en el hook.

## Aprobaciones

Aprobación: «Apruebo, y revisa cuales de las propuestas deberian estar en la metodologia general», 2026-12-27, sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje 4a7c8ee7-d170-4268-aa1b-f2f0c7fa41ad

Aprueba la propuesta, con el merge a `integracion`.

Aprobación: «si, de acuerdo.», 2026-12-27, sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje 2f0ccaeb-1760-4421-8be9-799dd9bd4b45

Lleva a la metodología general las cuatro reglas y deja la propuesta automática solo en el modo autónomo.

Aprobación: «si», 2026-12-27, sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje 5ff6a53f-058f-48f6-9d78-a0047268ad8d

Aprueba las nueve decisiones de la primera revisión, tal como se propusieron.

Aprobación: «si», 2026-12-27, sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje 40ce39f7-05e0-4a5f-93ef-c9958e348d07

Aprueba las cinco correcciones de la segunda revisión y la regla para parar: tras una última revisión, lo Bajo que aparezca se declara como límite en vez de corregirse; lo Medio o superior vuelve al dueño.

Aprobación: «si», 2026-12-27, sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje de4882cf-dc65-44f4-b16d-fed8b249a455

Aprueba que en el modo el push de rama pase solo con destino completo (S12, S13), con una revisión de seguridad de ese cambio. Reemplaza el control de `push.default` (C9).

Aprobación: «si aplica», 2026-12-27, sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje 38f7778b-449d-4b68-bf33-04647d3da135

Aprueba la lectura literal de `git config` (S16), con una revisión de ese cambio.

## Decisiones del agente

- **Lista de subcomandos de git en el modo** (2026-12-27): la lectura literal sola no cerraba S16, porque `git $(echo config) …` pasaba igual (probado en el hook). Se agrega la lista: un alias no puede reemplazar un subcomando propio de git. Solo niega más, y solo en modo autónomo. Va más allá de lo aprobado: Diego lo confirma o se revierte.

Aprobación: «si», 2026-12-27, sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje a0d54d43-6268-4f3c-89c0-f71f99013a19

Aprueba: `main` protegida como requisito del modo; S17, S18 y S20 como límites; corregir S19; conservar la lista de subcomandos.

Aprobación: «si, corrige S21 y crea el repositorio de prueba», 2026-12-27, sesión 0de5b645-bead-4bbe-bd7f-ae6533947d51, mensaje e228e09a-faf4-4197-9915-1a3dd8a529ad

## Prueba real (2026-12-27)

El modo funcionó de punta a punta. Quedan tres roces, sin daño, para un arreglo aparte: el anexo lleva a consultar la protección de `main` con `gh api`, que el hook niega (la comprobación ya la hace el hook al mergear); `echo "PAUTA_AUTONOMO=$PAUTA_AUTONOMO"` se niega (límite declarado; el anexo pide `printenv`); y `git merge-tree`, que solo lee, no está en la lista de subcomandos. Además, el dato de ejemplo quedó como «tu organización», menos evidente de lo que pide la regla.
