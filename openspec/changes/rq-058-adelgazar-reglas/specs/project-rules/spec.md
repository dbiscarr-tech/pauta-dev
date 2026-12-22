# Spec Delta

## MODIFIED Requirements

### Requirement: Cabe en el límite de Codex
Las reglas globales instaladas más un `AGENTS.md` de proyecto (el mayor entre la plantilla y el de este repositorio) NO DEBEN (MUST NOT) superar 28 KiB, que dejan 4 KiB bajo los 32 KiB que lee Codex.

#### Scenario: Las reglas crecen
- **CUANDO** un cambio deja la suma sobre 28 672 bytes
- **ENTONCES** `npm run check` falla
