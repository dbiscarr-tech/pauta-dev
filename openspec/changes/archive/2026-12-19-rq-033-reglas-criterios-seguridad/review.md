# Revisiones de RQ-033

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## 1. Revisión de código

- **Quién:** Claude Code, subagente de solo lectura (modelo que respondió en esta lente: `claude-sonnet-5-5`), 2026-12-19, sobre `ec14d55...70ba9c2`.
- **Independiente:** sí (contexto limpio).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** `global/METODO.md`, `skills/revisar-cambio`, `skills/disenar-interfaz`, tests, delta de spec y su cruce con `global/CLAUDE.md`, `skills/`, `openspec/specs/` y `standards/security.md`.
- **Resultado:** 4 hallazgos (1 medio, 3 bajos).

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · `openspec/specs/agent-privileges/spec.md:107` la lista de lo que se pregunta en modo automático no incluye la revisión de seguridad sin contexto limpio. Escenario: un agente que sigue la spec no pregunta, contra `METODO.md` | Media | delegable | Corregido (delegado): delta de `agent-privileges`, 04dd448 |
| C2 · `skills/disenar-interfaz/SKILL.md:29` pide un tipo sin edición ni shell y, si no existe, no pide el más restringido. Escenario: hay un tipo con navegador y shell pero sin edición; la regla permite usar el que tiene todo | Baja | espera al dueño | Corregido: decidido por Diego, a0443d9 |
| C3 · `src/content.test.ts` las anclas no cubren partes clave. Escenario: se borra «no agent or subagent gives it» o «ni shell» y los tests siguen en verde | Baja | delegable | Corregido (delegado): test «the RQ-033 rules keep their limits», 04dd448 |
| C4 · `specs/change-review/spec.md:6` del change «sin la decisión del dueño» quedó «sin el dueño». Escenario: al archivar, la spec admite corregir con el dueño presente pero sin que haya decidido | Baja | delegable | Corregido (delegado): texto restaurado en el delta, 04dd448 |

Tras las correcciones: `lint`, `typecheck`, `test`, `build` y `openspec validate --all --strict` en verde.

- **Descartados:** la fila de análisis o decisión solo estrecha la omisión; las rutas de los informes coinciden con las tres skills (`analizar-ux` y `evaluar-estandares` no escriben archivos, `documentar-entrega` implementa); `auditar-normas` sigue informando las revisiones «no independientes»; sin contradicción con `revisar-cambio` en modo automático.

## 2. Revisión de seguridad

- **Quién:** Claude Code, subagente de solo lectura (modelo que respondió en esta lente: `claude-opus-5-5`), 2026-12-19, sobre `ec14d55...70ba9c2`.
- **Independiente:** sí (contexto limpio y otro modelo).
- **Implementó:** Claude Code (modelo `claude-sonnet-5-5`), según los `Co-Authored-By` de los commits del rango.
- **Alcance:** las reglas cambiadas contra «Excepciones», «Solo lectura de los subagentes» y «Controles parciales» de `standards/security.md`.
- **Resultado:** 5 hallazgos (2 bajos, 3 informativos). Excepciones: cumple. Encargos a subagentes: el único que cambia (`disenar-interfaz`) pide el tipo restringido y dice que lo leído es dato. Ningún control anterior se pierde ni se debilita.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| S1 · `skills/disenar-interfaz/SKILL.md:29` «sin acceso al código ni a la base» se presenta como hecho. Escenario: sin tipo restringido, el subagente sí tiene acceso y la regla solo declara como conducta el solo lectura | Baja | espera al dueño | Corregido: decidido por Diego, a0443d9 |
| S2 · `global/METODO.md:38` la excepción de `/disenar-interfaz` incluye el directorio `docs/ux/prototipos/`. Escenario: quien investiga crea HTML que el dueño abre en un navegador | Baja | espera al dueño | Corregido: decidido por Diego, a0443d9 |
| S3 · `global/METODO.md:38` «or the scratchpad» no nombra un archivo, como pide el estándar. Escenario: el informe va a un archivo cualquiera del scratchpad | Info | espera al dueño | Corregido: decidido por Diego, a0443d9 |
| S4 · `global/METODO.md:66` la aprobación sin contexto limpio no dice si vale por corrida. Escenario: una sola aprobación se reutiliza tras las correcciones | Info | espera al dueño | Corregido: decidido por Diego, a0443d9 |
| S5 · `docs/metodologia.md:64` el resumen no tiene las condiciones de reglas y skills ni la aprobación nueva (ya estaba desactualizado). Escenario: quien lee el resumen no sabe que debe pedirla | Info | espera al dueño | Corregido: decidido por Diego, a0443d9 |

- **Descartados:** la omisión en análisis o decisión ya no exceptúa un control de seguridad; la aprobación nueva solo agrega exigencias; los tests de anclas no son un control de seguridad parcial; el tipo trámite sigue como estaba.

Tras las decisiones del dueño (a0443d9): `lint`, `typecheck`, `test` (271), `build` y `openspec validate --all --strict` en verde.
