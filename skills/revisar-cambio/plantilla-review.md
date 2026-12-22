# Plantilla de `review.md`

Anexo de `/revisar-cambio` (paso 4). Las «Reglas», la tabla de riesgo y el cierre están en `SKILL.md`.

```markdown
# Revisiones de <RQ-xxx>

Registro de las revisiones del change y de la decisión sobre cada hallazgo.

## <n>. Revisión de código | Revisión de seguridad

- **Quién:** <agente> (modelo que respondió en esta lente: `<modelo>`), <AAAA-MM-DD>, sobre `<base>...<commit>`.
- **Independiente:** sí (contexto limpio; en la de seguridad, además, otro modelo) | parcial (solo seguridad: contexto limpio y el mismo modelo) | no (misma sesión que implementó).
- **Modo sin pausas:** activado por el dueño (solo si lo está).
- **Implementó:** <agente> (modelo `<modelo>`), según los `Co-Authored-By` de los commits del rango; en modo orquestador, según el modelo que la sesión anotó en la evidencia de cada tarea de `tasks.md` (los commits llevan el de la sesión); «sin dato» si no lo dicen.
- **Alcance:** qué archivos y qué preguntas se revisaron.
- **Anexos leídos:** los que nombró la lente (lo declara ella; no es prueba).
- **Resultado:** <n> hallazgos (<altos/medios/bajos/informativos>), o «sin hallazgos» con lo que se comprobó.

| Hallazgo | Severidad | Clasificación | Decisión (dueño) |
|---|---|---|---|
| C1 · <archivo:línea> <qué falla, en una frase>. Escenario: <entrada o estado → resultado> | Alta, Media, Baja o Info | delegable o espera al dueño | Pendiente |

- **Descartados:** lo que se miró y no es un problema, y por qué.
```

Numerar los hallazgos con una letra por revisión (C de código, S de seguridad) para citarlos después. Severidad: **Crítica**, daño grave o masivo, como pérdida de datos o acceso de terceros a información ajena (se trata como Alta en el flujo); **Alta**, se pierde o expone información, o se salta un permiso; **Media**, resultado incorrecto en un flujo normal; **Baja**, un borde poco probable o sin daño; **Info**, una mejora sin error.
