Rango: bcfa7d0a1ddf46be00939e119a505dd5ca65890e..b0c6cdd9f38c8bee525ffd607612729afab15362

**Modelo que responde:** `claude-opus-5-6` (lente de seguridad, contexto limpio, solo lectura).

**Alcance:** `00b695a..b0c6cdd` en `skills/` (`SKILL.md` y `criterios-seguridad.md` de `/revisar-cambio`), `src/content.test.ts` y el delta `specs/change-review/spec.md`, con `design.md` y `review.md`.

**Archivos de criterios leídos:** `criterios-seguridad.md` y `plantilla-review.md` del repositorio (la skill instalada aún no trae anexos) y `~/.claude-personal/standards/security.md` (excepciones, solo lectura, controles parciales y parte de «Agentes de código»).

**Resultado: sin hallazgos.** S4 resuelto, con el límite enumerado; S5 resuelto, la regla está en el anexo que recibe la lente; el recorte de redacción no debilita ningún control; nada nuevo en credenciales, push, merge, dependencias, CI ni excepciones. `node --test src/content.test.ts src/review-raw.test.ts`: 74 de 74.

**Aprobaciones** (script instalado, sin `--home`):
- Modo sin pausas: `buscar "activa el modo sin pausas"` imprime «ningún mensaje del dueño contiene esa cita en este proyecto» (salida 1). Sin verificar, no autoriza nada.
- Decisión sobre S4 a S6: `buscar "si corrige"` imprime «sesión 9808a64d-1ea2-4ca6-ad9c-dc90cb2bf180 · mensaje 25cd6004-9073-4767-9649-8465c8145972 · 2026-12-22T17:53:18.708Z · «si corrige»».

**Descartados:** `review.md` cita «si corrige» sin ids (es una decisión sobre hallazgos, no una omisión de control); la primera instalación sin anexos está prevista y bloquea el cierre; `design.md:43` dice 14 329 bytes y el archivo pesa 14 318.
