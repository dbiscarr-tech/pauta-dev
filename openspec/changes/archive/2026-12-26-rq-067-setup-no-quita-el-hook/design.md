# Design

## Context

`cli.ts` elige el perfil antes de `prepareSetup` y usa `DEFAULT_PROFILE` al presionar Enter o con `--yes`. El manifiesto ya guarda `perfil` por sección. `planSetup` marca «quitar» lo que el perfil nuevo no trae, también el hook. `doctor` compara contra el perfil registrado, así que una instalación `base` está «al día».

## Goals / Non-Goals

**Goals:** que perder el hook requiera haberlo pedido y visto.

**Non-Goals:** ver proposal.md, «Fuera de alcance».

## Decisions

- **Perfil propuesto = el instalado**, en vez de fijar `personal`. Evita el cambio de perfil por accidente en los dos sentidos. Un agente sin instalación cuenta como `personal`: tomar el de la carpeta común lo dejaba sin hook sin aviso (S1).
- **Segunda confirmación solo si el hook desaparece entero**, detectado en el dominio: operaciones «quitar» bajo el destino de permisos del adaptador y ningún archivo deseado allí. Se descartó confirmar cualquier cambio de perfil (más preguntas sin más protección) y una bandera nueva `--quitar-permisos` (nombrar `--perfil` ya expresa la intención).
- **`doctor` avisa sin fallar**: `base` sin permisos es una elección válida.

## Arquitectura

Las reglas van en `src/domain/` (perfil propuesto a partir del manifiesto; permisos que un plan quita), sin disco ni preguntas, como comprueba `src/architecture.test.ts`. `cli.ts` pregunta; `plan-text.ts` y `doctor-text.ts` redactan.

## Estándares

- Seguridad, «Agentes de código: privilegios y entradas no confiables» (`standards/security.md`): se verifica con la revisión de seguridad de `/revisar-cambio`.
- Seguridad, «Controles de seguridad parciales»: el límite (no cubre borrar la carpeta por fuera de `setup`) se declara en `standards/security.md`.

## Risks / Trade-offs

- [Un script que dependía de `--yes` para pasar a `personal`] → ahora conserva el perfil; se anota en el README.
- [La segunda pregunta se responde sin leer] → es una pregunta distinta, con el agente y la carpeta; sigue siendo un control parcial.
