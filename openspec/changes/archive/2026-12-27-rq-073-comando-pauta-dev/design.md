## Context

`package.json` declara un solo binario (`ia_dev` → `dist/cli.js`). Ver `proposal.md`.

## Goals / Non-Goals

**Goals:** `pauta-dev` e `ia_dev` hacen lo mismo; el texto visible usa `pauta-dev`.

**Non-Goals:** renombrar archivos, carpetas o el manifiesto; avisar o retirar el alias.

## Decisions

- **Dos entradas en `bin` al mismo archivo.** `cli.ts` ya compara la ruta real (`realpathSync`), así que el enlace de cualquiera de los dos lo ejecuta. `npx pauta-dev` sigue resolviendo porque un binario lleva el nombre del paquete.
- **Sin aviso en el alias.** Saber con qué nombre se invocó depende del enlace o del envoltorio que crea npm, y en Windows no llega al programa: el aviso sería parcial.
- **El texto dice `pauta-dev` aunque se haya invocado `ia_dev`.** Un solo nombre en mensajes y reglas; el otro se menciona una vez en el README como alias.

## Arquitectura

No cambia el dominio (`src/domain/`): solo la entrada y los textos.

## Estándares

- «Versiones y commits» y «Publicación de paquetes» (`standards/delivery.md`): sin cambios en el flujo de publicación; agregar un binario es compatible.

## Risks / Trade-offs

- [`METODO.md` y las reglas crecen 3 bytes por mención] → los tests de tamaño lo controlan.
- [Alguien ya tiene otro comando `pauta-dev` en el PATH] → improbable: es el nombre del paquete propio; npm avisa al instalar.
- [Las reglas ya instaladas siguen diciendo `ia_dev setup` hasta el próximo `setup`] → el alias lo cubre.
