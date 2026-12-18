## Context

`~/.ia_dev/manifiesto.json` es `{ secciones: { <agente|comun>: { version, perfil, archivos } } }`. `planSetup` trata como sobrante todo archivo de la sección que ya no está entre los destinos: al cambiar de carpeta, sobra la instalación anterior entera. `doctor` resuelve las carpetas con el entorno del momento, así que con otra carpeta informa mal. `applyPlan` solo copia en `respaldar-y-reemplazar`.

## Goals / Non-Goals

**Goals:** independencia entre carpetas, respaldo completo por instalación y lectura transparente del manifiesto actual.

**Non-Goals:** restaurar o desinstalar, purgar respaldos y cambiar cómo se elige la carpeta (siguen mandando las variables de cada agente).

## Decisions

1. **Un solo manifiesto, con la carpeta en la clave.** La sección de la carpeta por defecto conserva la clave actual (`claude-code`); las demás son `claude-code@<ruta>`. Cada sección guarda además `directorio` y `comun` (la raíz de estándares con que se calculó, porque cambia el texto instalado). Así `doctor` las encuentra todas y, con una sola carpeta por defecto, una versión anterior de ia_dev sigue leyendo el archivo. Descartado: un manifiesto por carpeta, porque `doctor` no sabría qué carpetas revisar.
2. **Secciones antiguas: la carpeta se deduce de sus archivos.** Una función pura del dominio normaliza el manifiesto al leerlo: para un agente, la carpeta sale de la ruta más corta que termina como su archivo de reglas (`{dir}/CLAUDE.md`, `{dir}/AGENTS.md`, …); para `comun`, de lo que precede a `standards/` o `products/`. Si no se puede deducir, es la carpeta por defecto. `doctor` no escribe la normalización; `setup` la guarda al escribir el manifiesto.
3. **`prepareSetup` recibe las carpetas ya resueltas.** `setup` las resuelve del entorno como hoy; `doctor` pasa las registradas. Evita fabricar variables de entorno (Gemini CLI les suma una subcarpeta).
4. **Archivos compartidos.** Al escribir un destino, se actualiza su hash en todas las secciones que lo listan, para que ninguna lo vea como editado; el plan avisa con qué carpeta se comparte. Si las dos necesitan textos distintos, la otra lo verá como «outdated», que es cierto. `keptByOthers` ya impide quitarlo mientras otra sección lo use. Un destino en conflicto solo se quita del registro de las instalaciones de esta corrida, no del resto.
5. **Respaldos en `~/.ia_dev/respaldos/<fecha>/`.** Dentro, la ruta relativa al home; lo que está fuera del home va bajo `raiz/` con su ruta absoluta. Si la carpeta de esa fecha ya existe, se usa `<fecha>-2`, `-3`, …. Carpeta `0700`; la copia conserva los permisos del original y es exclusiva (`COPYFILE_EXCL`). La copia precede a la escritura o al borrado: si falla, la operación falla y la instalación se detiene como hoy. Los enlaces de `instalar.sh` no se copian (el original queda en el clon).
6. **Acciones del plan.** `reemplazar` y `quitar` pasan a respaldar; `respaldar-y-reemplazar` se mantiene para que el plan siga distinguiendo lo que era del usuario. El resumen cuenta todas las copias e indica la carpeta.

## Arquitectura

Claves, normalización del manifiesto y avisos son reglas puras en `src/domain/` (sin disco ni CLI, como exige `architecture.test.ts`). La copia y la carpeta de respaldos quedan en `src/infrastructure/filesystem.ts`; `setup.ts` y `doctor.ts` solo componen.

## Estándares

- **Datos:** `standards/data.md` no tiene entrada sobre formatos de archivos propios; no se adopta ninguna. La compatibilidad se cubre con la decisión 1.
- **Seguridad:** el catálogo no tiene entrada sobre copias locales; se aplica mínimo privilegio (carpeta `0700`, permisos del original). No se envía nada fuera de la máquina ni se guardan credenciales nuevas.
- **Entrega:** «Versiones y commits» y «Cambios publicados» de `standards/delivery.md`: entra en la 0.3.0, aún sin publicar (sin subir la versión), y el cambio de ubicación de los respaldos se anota en el PR y el README.

## Risks / Trade-offs

- [Los respaldos se acumulan] → una carpeta por instalación, fácil de borrar; se documenta en el README.
- [Secretos de la configuración quedan copiados, p. ej. `opencode.jsonc`] → carpeta solo del usuario; se documenta.
- [Deducir mal la carpeta de una sección antigua] → cae en la carpeta por defecto, que es el comportamiento actual; además ahora todo lo quitado queda respaldado.
- [Volver a una versión anterior de ia_dev con varias carpetas registradas] → esa versión no conoce las claves con `@`: su `doctor` falla. Se documenta.
- [Probar `setup` puede escribir en la configuración real] → las pruebas aíslan `HOME` **y** las variables de carpeta (pasó en RQ-016).

## Migration Plan

Sin pasos manuales: la primera corrida de `setup` reescribe el manifiesto. Para volver atrás, se instala la versión anterior; los respaldos quedan en disco.
