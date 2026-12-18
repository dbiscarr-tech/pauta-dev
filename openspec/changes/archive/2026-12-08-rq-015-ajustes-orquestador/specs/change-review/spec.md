## ADDED Requirements

### Requirement: Delegación a subagentes
Cada encargo a un subagente DEBE (MUST) indicar sus herramientas según el rol, cómo se sabe que terminó y su plazo. Quien investiga o analiza DEBE (MUST) limitarse a leer, con un tipo de agente de solo lectura donde exista, salvo el informe que escribe su skill y el árbol temporal de `/auditar-normas`; escribir documentación cuenta como implementar. Quien revisa NO DEBE (MUST NOT) escribir fuera de `review.md`; sin OpenSpec devuelve el texto y la sesión lo pone en el PR. Quien implementa NO DEBE (MUST NOT) commitear, publicar ni usar credenciales de producción. La sesión DEBE (MUST) avisar el inicio, un bloqueo y el término, con un avance breve que no acorta las revisiones ni las decisiones del dueño. Pasado el plazo, la sesión DEBE (MUST) revisar el encargo y decidir esperar, redirigir o detener. La sesión DEBE (MUST) integrar, verificar y commitear de a una tarea. Varios subagentes solo PUEDEN implementar en paralelo en tareas que no dependen entre sí, con archivos distintos y un árbol de trabajo cada uno. Un subagente NO DEBE (MUST NOT) lanzar otros, salvo la revisión por lentes de `/revisar-cambio`.

#### Scenario: Encargo de investigación
- **CUANDO** la sesión delega una investigación
- **ENTONCES** el encargo pide solo lectura e indica el término esperado y el plazo

#### Scenario: Plazo vencido
- **CUANDO** un subagente supera su plazo
- **ENTONCES** la sesión lo revisa, lo informa y decide esperar, redirigir o detener

#### Scenario: Tareas que comparten archivos
- **CUANDO** dos tareas de implementación tocan el mismo archivo
- **ENTONCES** no se implementan en paralelo
