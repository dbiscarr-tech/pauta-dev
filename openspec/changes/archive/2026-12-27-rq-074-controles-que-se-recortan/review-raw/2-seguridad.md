Rango: 180465c78df3085f8a2f8ff53b50ab97c144a59f..ce761cbb4fae510e235cb367ab775c45add41ccc

## Revisión de seguridad

- **Quién:** subagente de Claude Code (modelo que respondió en esta lente: `claude-opus-5-6`), 2026-12-27.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Modo sin pausas:** no activado.
- **Implementó:** Claude Sonnet 5.6, según el `Co-Authored-By` de ce761cb.
- **Alcance:** los 9 archivos del diff. Contrasté la regla con el issue #103, la fila RQ-074, el proposal, el design y el delta de spec. También con `global/METODO.md`, `standards/security.md`, `standards/method-autonomous.md`, `standards/method-unattended.md` y los `review.md` de RQ-060 y RQ-061. Preguntas:
  - si permite omitir un control sin decir quién lo aprueba;
  - si declara lo que no cubre;
  - si da permisos, credenciales o merge a un agente;
  - si debilita un control anterior;
  - si el texto llega entero al agente.
- **Anexos leídos:** `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/criterios-seguridad.md` y `/Users/DiegoBiscar/.claude-personal/skills/revisar-cambio/plantilla-review.md`.
- **Resultado:** 2 hallazgos (0 altos, 0 medios, 1 bajo, 1 informativo). Ninguno es una vulnerabilidad explotable.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `openspec/config.yaml:27` y `skills/nuevo-proyecto/plantillas/config.yaml:32` (y el requirement en `specs/project-rules/spec.md:6`) La regla deja cerrar la pérdida con «decir que queda sin reemplazo», pero no dice quién la aprueba. El borrador del issue #103 terminaba con «El dueño aprueba esa lista», y `proposal.md:7` lo mantiene; esa frase no llegó al texto que lee el agente ni a la spec. Escenario: en un proyecto nuevo, un agente recorta una skill, escribe «queda sin reemplazo» y toma esa declaración como suficiente, sin destacar al dueño que está aprobando una pérdida. Atenuantes: `METODO.md` sigue exigiendo la aprobación del dueño para toda propuesta y para omitir un control, y el modo autónomo aparta los cambios a controles de seguridad, CI, permisos y reglas de agentes. Propuesta: agregar al final de la regla «; el dueño aprueba esa lista», y lo mismo en el requirement y en el test. | Baja | espera al dueño | Pendiente |
| S2 · `openspec/changes/rq-074-controles-que-se-recortan/design.md:32-33` Los límites declarados están incompletos («Controles de seguridad parciales», `standards/security.md:81`, usado aquí como criterio: la regla no se declara control parcial). Solo dicen que el agente puede omitir la lista y que los proyectos existentes no la reciben. Falta: (a) lo que se pierde después de aprobar la propuesta, al aplicar o al corregir un hallazgo; (b) los arreglos `fix/…` sin change, que no pasan por `rules.proposal`. Escenario de (a), ya ocurrido: `proposal.md:3` cita C9 de RQ-061 como motivo, pero ese control lo borró la corrección de C3, durante la revisión; con esta regla se habría perdido igual. Propuesta: agregar los dos límites a «Risks», decir que ahí solo queda «Comportamiento anterior» de `/revisar-cambio`, y no presentar C9 como un caso que la regla evita. | Info | espera al dueño | Pendiente |

- **Descartados:**
  - **Control debilitado por el diff:** ninguno. En los archivos existentes solo agrega líneas; «Comportamiento anterior» (`skills/revisar-cambio/SKILL.md:19`) no cambia.
  - **Privilegios de agentes:** no da credenciales, push a `main` ni merge, no toca hooks ni CI y no hace ejecutar texto externo.
  - **Regla descartada por el YAML:** va entre comillas. `openspec instructions proposal` la entrega entera en este repositorio. No probé la plantilla en un proyecto temporal (tarea 2.4, pendiente); ahí solo comprobé el texto y los tests.
  - **«(regla, skill, permiso, paso del CI)» no nombra hooks ni validaciones de la app:** es la lista del issue #103 y se lee como ejemplos; no hay un caso confirmado de omisión.
  - **Sobrescribir proyectos existentes:** `skills/nuevo-proyecto/SKILL.md:23` manda no tocar un `config.yaml` que ya existía, igual que el escenario del delta.
  - **Aprobaciones del dueño:** la «Decisión de Diego (2026-12-27)» elige dónde va la regla; no omite un control ni activa un modo. Por eso no corrí `verificar-aprobacion.mjs`, y no comprobé esa cita.
  - **Dependencias y secretos:** no hay paquetes nuevos ni credenciales en el diff; no corrí `npm audit`.

**Comprobaciones:** `node --test src/content.test.ts`, 72/72. `openspec validate --all --strict`, 30/30. No corrí `npm run check` completo; el 390/390 es el dato de `tasks.md`. El árbol quedó limpio.
