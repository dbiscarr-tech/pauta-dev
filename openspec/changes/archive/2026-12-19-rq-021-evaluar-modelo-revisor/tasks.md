## 1. Ensayo

- [x] 1.1 Script que reconstruye cada caso en un clon cortado en el commit revisado y corre la revisión con cada modelo. Evidencia: `lab-orquestacion/reviewer_model.py check`: 2 copias con su diff y sin referencias posteriores.
- [x] 1.2 Correr las 6 revisiones y comprobar qué modelo respondió en cada una. Evidencia: 6 corridas `success`, `modelUsage` con el modelo pedido; 2,15 USD.
- [x] 1.3 Juntar los hallazgos sin autor, confirmarlos y compararlos. Evidencia: tabla de `docs/evaluacion-revisor.md`; precisión sin medir, anotado en «Límites».
- [x] 1.4 Escribir `docs/evaluacion-revisor.md` con resultados, límites y recomendación. Evidencia: `docs/evaluacion-revisor.md`.

## 2. Estudio completo

- [x] 2.0 Diego aprueba retomarlo y el gasto — evidencia: 2026-12-18, «sí, avanza con el 021»
- [x] 2.1 Fijar casos, rangos y la referencia excluida · verifica: owner en DEV — fijados en `design.md`; falta el visto de Diego — Diego, 2026-12-19: «estoy de acuerdo» con el resultado sobre estos casos
- [x] 2.2 Arnés: ejecución aislada sin credenciales, esfuerzo fijo y skill de un commit fijo — evidencia: prueba del sandbox y corrida de humo (0,38 USD, sin error)
- [x] 2.3 Correr 15 casos × 3 modelos × 3 repeticiones — evidencia: 118 de 135 al llegar al tope de 55 USD; Diego aceptó cerrar así (2026-12-19)
- [x] 2.4 Confirmar y comparar los hallazgos a ciegas; Diego decide los dudosos · verifica: owner en DEV — juzgados 245; falta que Diego revise 4 dudosos y la muestra — Diego, 2026-12-19: «estoy de acuerdo»
- [x] 2.5 Actualizar `docs/evaluacion-revisor.md` y registrar la decisión de Diego — evidencia: `docs/evaluacion-revisor.md`

## 3. Definición de terminado

- [x] 3.1 `openspec validate --strict` y change archivado en el PR — evidencia: `openspec validate --all --strict` y este archivado
- [x] 3.2 RQ-021 ✅ en `docs/REQUIREMENTS.md` — evidencia: `docs/REQUIREMENTS.md`
- [x] 3.3 PR con `Closes #4` y CI en verde — evidencia: el PR de esta rama
