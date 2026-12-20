# Reglas más simples y más margen para el agente

Contraste de RQ-035, RQ-037, RQ-040 y RQ-041 con recomendaciones vigentes (consultadas el 2026-12-20). Origen de RQ-042.

## Qué dicen las fuentes

- Las instrucciones para modelos anteriores suelen ser demasiado prescriptivas y pueden empeorar el resultado; basta una indicación breve ([Anthropic, Fable 5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5)).
- Quitar o acotar condiciones de parada innecesarias, reescribir las reglas absolutas con alcance y motivo, y mantener la confirmación en lo riesgoso o irreversible ([Anthropic, Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)).
- Menos de 200 líneas por `CLAUDE.md`; más largo reduce el cumplimiento ([Claude Code, memoria](https://code.claude.com/docs/en/memory)). Lo obligatorio va en hooks o permisos ([buenas prácticas](https://code.claude.com/docs/en/best-practices)).
- Las condiciones de parada, como un máximo de iteraciones, son habituales ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)).
- Los archivos de contexto en general no mejoran el éxito y suben el costo más de 20 % ([arXiv 2602.11988](https://arxiv.org/abs/2602.11988)). Otro estudio no detectó efecto del tamaño ([arXiv 2605.10039](https://arxiv.org/abs/2605.10039)).

## Qué pasa en pauta-dev

- `global/METODO.md`: 3.021 palabras el 2026-12-17 y 4.063 el 2026-12-20.
- «Retry cap»: 153 palabras al proponerse y 301 tras corregir las revisiones. «Proof of concept»: 387. «Automatic mode»: 221.
- El ciclo observado: la revisión halla un borde, se corrige agregando texto a la regla y los tests fijan frases exactas.

## Decisión del dueño (2026-12-20)

- RQ-041 (#57) y la propuesta #54 se descartan.
- Se abre RQ-042 para simplificar el método.

## Punto de partida para RQ-042

- Tope de reintentos, texto a probar: «Si una verificación sigue fallando tras unos 3 intentos reales, detente y di qué falla, qué probaste y qué propones. Nunca la hagas pasar desactivándola o debilitándola.»
- Comparar la versión larga y la corta con casos de prueba antes de adoptarla.
- #51 (secretos en el CI) es un control automático y sigue vigente; #52 y #53 esperan una falla real.

## Límites

Las guías son de modelos Claude recientes; el método también rige a otros agentes y a un implementador Haiku. De los dos estudios se leyó solo el resumen. Las páginas de Anthropic consultadas no tratan el debilitamiento de tests. No se ha medido que la versión corta funcione mejor.
