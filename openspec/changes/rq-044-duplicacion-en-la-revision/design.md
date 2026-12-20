## Contexto

- La línea 64 de `skills/revisar-cambio/SKILL.md` ya incluye «código repetido que ya existe en el proyecto o en el kit», «con menor prioridad». La premisa del #53 («no se encontró un criterio») es solo parcialmente cierta: hay criterio, sin método.
- `docs/evaluacion-simplificacion.md` (2026-12-20): «#52 y #53 esperan una falla real». Este change no la tiene: la propone medir antes. El dueño lo pidió igual el 2026-12-20; la decisión de adoptar queda para después de medir.
- Las reglas del método crecieron en cada ciclo (`METODO.md`: 3.021 palabras el 2026-12-17 y 4.063 el 2026-12-20); un cambio que agrega texto sin mostrar que corrige algo contradice RQ-042.

## Decisiones

- **Medir antes de escribir.** El criterio nuevo solo existe si la línea actual falla en el caso sembrado. Es el mismo orden que RQ-042 («comparar antes de adoptar»).
- **Tres casos** (datos inventados, en un repositorio temporal sin remoto ni credenciales, fuera de `pauta-dev`):
  1. *Duplicado sembrado*: el repositorio tiene una validación (`isValidRut` en `src/lib/rut.ts`) y el diff agrega otra equivalente con otro nombre y la misma condición. Esperado: un hallazgo que cita ambas ubicaciones.
  2. *Control sin duplicado*: el diff agrega una función nueva sin equivalente. Esperado: ningún hallazgo de duplicación.
  3. *Parecidas por razones distintas*: dos validaciones de forma parecida con reglas de negocio distintas (monto de una factura y de una nota de crédito). Esperado: ningún hallazgo de duplicación.
- **Umbral fijado antes de correr** (propuesta de `standards/integrations.md`: 2 de 3 en el resto): 2 de 3 en el caso 1; 3 de 3 en los casos 2 y 3 (un falso positivo cuesta atención del dueño). No se baja al ver el resultado.
- **Corridas:** 3 por caso, en un subagente `pauta-revisor` de solo lectura con contexto limpio y el modelo de la lente de código (Sonnet), contra la skill actual. Si se redacta el criterio nuevo, 3 más por caso con la skill modificada, en una copia fuera del repositorio.
- **Límite conocido:** el subagente carga las reglas globales de quien lo lanza y no las del repositorio temporal; se anota como límite (`docs/evaluacion-comportamiento.md`).
- **Severidad y clasificación:** un duplicado es Baja o Info y delegable (no exige elegir un comportamiento); la skill ya lo dice en su regla general, no se agrega texto.

## Estándares

- Entrega: entrada «Duplicación en el diff» en `standards/delivery.md`, solo si se adopta. Criterio propio de pauta-dev, sin norma externa.
- Evaluación de comportamiento: «Evaluación de comportamiento no determinista» de `standards/integrations.md` (casos, umbral previo, 3 corridas, contexto limpio).

## Arquitectura

No aplica: contenido de la skill y del catálogo.

## Riesgos y límites

- Es una búsqueda del revisor, no una garantía: no encuentra duplicados escritos de forma muy distinta ni los que están fuera del repositorio y del kit.
- 3 corridas detectan fallos frecuentes, no raros; los diffs son de pocas líneas.
- Quien califica es la misma sesión que escribió los casos (límite ya declarado en el piloto de RQ-039).
