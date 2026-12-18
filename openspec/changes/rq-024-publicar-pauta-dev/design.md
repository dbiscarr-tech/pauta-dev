## Context

`package.json` ya apunta a `github.com/dbiscarr-tech/pauta-dev` y `release.yml` publica con OIDC y procedencia al empujar un tag `v*`. El paquete `pauta-dev` de npm es de Diego (confirmado). Falta crear el repositorio y publicar.

## Decisiones

- **Historial limpio (D1 de RQ-011)**: el repositorio nuevo nace de un solo commit con el árbol de `main`; los issues, PR y tablero de `ia_dev` no pasan. Alternativa descartada: reescribir el historial de `ia_dev`, porque es más riesgoso y no sirve a los enlaces ya hechos.
- **El árbol que se publica es el de `main` al terminar la revisión**, sin `openspec/` ni `.claude/` si Diego decide dejarlos fuera del repositorio público (se le pregunta en el paso 2; por defecto se publica lo que lista `files` más lo que ya está versionado).
- **Orden fijo**: revisión → repositorio → publicador de confianza → tag. El publicador de confianza se configura antes del tag porque npm no permite publicar dos veces la misma versión y una falla de OIDC no debe consumirla (`release.yml` ya crea el GitHub Release antes de `npm publish`).
- **Sin credenciales**: nada de tokens de npm en archivos ni secretos; si hiciera falta uno, lo configura Diego y se revoca.

## Arquitectura

No cambia código ni módulos.

## Estándares

- Entrega: «Publicación de paquetes» y «Avisos de deprecación» de `~/.claude/standards/delivery.md` (solo desde CI, con procedencia, `npm audit signatures`).
- Seguridad: `~/.claude/standards/security.md` (contacto, agentes con privilegio mínimo: el agente no usa credenciales de npm ni publica por su cuenta; los pasos 2 a 4 que requieran cuentas los ejecuta Diego o los aprueba antes).
