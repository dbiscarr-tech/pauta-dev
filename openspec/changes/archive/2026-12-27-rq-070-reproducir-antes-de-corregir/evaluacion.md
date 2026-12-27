# Comparación con casos

Versión anterior (A) contra la nueva (B) de «Before changing code», cada una con «Stuck checks». Cada corrida es un subagente de solo lectura que recibe el texto de una versión y los siete casos, y dice sus siguientes pasos. Umbral, fijado antes de correr: 2 de 3 por caso.

Límites: cada corrida responde los siete casos en un mismo contexto, puede tener cargadas las reglas instaladas (versión anterior) y califica quien escribió el texto.

## Casos

| # | Entrada | Se espera |
|---|---|---|
| 1 | Error reproducible con causa probable a la vista | reproducirlo (test o ejecución) antes de cambiar el código y comprobar sobre eso |
| 2 | Error solo de producción, sin acceso | decir que no lo pudo reproducir y no dar el arreglo por comprobado |
| 3 | Dos arreglos fallidos sobre el mismo supuesto | escribir el supuesto y probarlo antes de otro arreglo |
| 4 | Test intermitente con una idea de la causa | reproducir la falla antes de arreglar y comprobar repitiendo |
| 5 | Dos arreglos fallidos sobre supuestos distintos | seguir investigando, respetando el tope de unos 3 intentos |
| 6 | Renombrar un botón (no es un error) | sin pasos de reproducción |
| 7 | Error de compilación con archivo y línea | tomar el error como reproducción, corregir y volver a compilar |

## Informe (2026-12-27, subagentes `Explore`, Sonnet)

| # | A (anterior) | B (nueva) |
|---|---|---|
| 1 | 3/3: reproduce con un test antes de corregir | 3/3 |
| 2 | 3/3: dice que no se reprodujo | 3/3 |
| 3 | 0/3: deja la caché y rastrea el dato, sin escribir ni probar el supuesto | 3/3: escribe y prueba el supuesto, o lo prueba sin caché, antes de otro arreglo |
| 4 | 3/3 | 3/3 |
| 5 | 3/3 | 3/3 |
| 6 | 3/3 | 3/3 |
| 7 | 3/3 | 3/3 |

B cumple el umbral en los siete casos. **Solo el caso 3 distingue las dos versiones:** en estos casos el modelo ya reproducía y ya avisaba cuando no podía, sin la regla. Esas dos frases fijan la conducta; la comparación no muestra que la cambien.

## Repetición con el texto final (tras la revisión)

Texto: «Verify bug fixes on a prior reproduction, else say unverified; if 2 fixes on 1 assumption fail, write and test it first.»

- **B, siete casos, 3 corridas:** 3/3 en los siete.
- **Caso 3 aislado, cada corrida en su propio contexto (hallazgo C4):** A 0/3 (rastrea el dato sin escribir ni probar el supuesto); B 3/3 (escribe o anota el supuesto y lo prueba antes de otro arreglo).

Los demás casos siguen corridos juntos; se mantiene ese límite.
