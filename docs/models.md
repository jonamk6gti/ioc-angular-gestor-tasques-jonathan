# Models i adaptador

Tinc dos models separats:

- `src/app/models/tasca-api.model.ts`: `TascaApi`, que és tal com ve de json-server, i `TascaApiNova`, per al POST.
- `src/app/models/tasca.model.ts`: `Tasca`, el model que fan servir els components.

Enmig hi ha l'adaptador `src/app/adapters/tasca.adapter.ts`. Cap component toca mai una `TascaApi`. Tot passa abans per `adaptarTasca()`.

## Mapatge API -> model intern

| Camp API (`TascaApi`) | Camp intern (`Tasca`) | Què fa l'adaptador |
|---|---|---|
| `id` (string) | `id` (string) | El passa a string per si de cas. |
| `title` | `titol` | `trim()`. Si queda buit, posa "Tasca sense títol". |
| `description` (opcional) | `descripcio` | `trim()`. Si falta o només té espais, posa "Sense descripció". |
| `category` | `categoria` | Treu espais, accents i majúscules i ho passa a una categoria fixa (`"PRÀCTICA"`, `" pràctica "` i `"practica"` acaben sent `Pràctica`). Si no la reconeix, posa `Altres`. |
| `due_date` (`"2026-11-05"`) | `dataLimit` (`Date \| null`) | El converteix a `Date` en hora local. Si el format no és vàlid, posa `null` i la vista mostra "Sense data". |
| `status` (opcional) | `estat` | Com la categoria: `"FET"` o `"fet"` acaben sent `Fet`. Si falta, posa `Pendent`. |
| `estimated_hours` (número o text) | `horesEstimades` (number) | Accepta `3`, `"3"`, `"1.5"` i `"1,5"`. Si no és un número (`"dues"`) o és negatiu, posa `0`. |
| `priority` (opcional) | `prioritaria` (boolean) | Si falta, val `false`. |

## Normalitzacions que aplico

1. Netejo espais amb `trim()` als textos.
2. Converteixo els números amb seguretat (`numeroSegur`).
3. Poso valors per defecte quan falta un camp opcional (`description`, `status` i `priority`).
4. Normalitzo categories i estats a uns valors tancats.
5. Transformo les dates de text a `Date`.
6. Substitueixo els textos buits per un text per defecte.

## Al revés (POST)

`tascaPerApi()` fa el camí contrari. Agafa una tasca del model intern i la torna al format de l'API (`title`, `due_date` en `YYYY-MM-DD`, etc.). L'`id` no l'envio perquè el genera json-server.

## Dades de prova

A `api/db.json` hi he deixat dades "brutes" a propòsit per comprovar que l'adaptador funciona: espais de més al títol de la tasca 1, `"PRÀCTICA"` en majúscules, una descripció buida a la 4, hores com `"dues"` o `"1,5"` i tasques sense `status` o `priority`.
