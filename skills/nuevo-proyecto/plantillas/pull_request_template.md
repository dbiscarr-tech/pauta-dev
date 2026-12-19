## Qué cambia

<!-- Resumen breve (pocas líneas). El detalle está en el change de OpenSpec archivado: enlázalo en vez de repetirlo. -->

Closes #<!-- número del issue del requerimiento (RQ-xxx) -->

## Definición de terminado

<!-- La lista completa está en las reglas globales del agente; esta es su versión para marcar. Si el change no es de una app web, el gate, el «probado en…» y el nivel de OpenSpec son los de su tipo en «Change types»; adapta esos puntos. -->

- [ ] Tests de la lógica central y del comportamiento clave
- [ ] `npm run check` en verde
- [ ] Revisión del diff con `/revisar-cambio`, con el resultado en `review.md` del change: qué se revisó, hallazgos y qué se corrigió
- [ ] Probado en la app corriendo, con una base aislada (flujo principal, permisos y vista móvil)
- [ ] Change de OpenSpec validado (`openspec validate --strict`) y archivado en este PR
- [ ] Requerimiento marcado ✅ en `docs/REQUIREMENTS.md`
- [ ] CI en verde en este PR
