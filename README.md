# Gestor de Tasques IOC

Projecte del mòdul DA2_OA01 (Programació Avançada amb Angular) de l'IOC.

## Autor

Jonathan

## Què fa l'app

És una app per organitzar les tasques del curs: estudiar, pràctiques, lliuraments, reunions i coses personals.

Des de l'EAC3, les tasques ja no estan escrites al codi. Venen d'una API local feta amb json-server. Puc buscar-les per text i per categoria, veure'n el detall i crear-ne de noves. A més, l'app recorda les últimes cerques que he fet.

## Versions

- Node.js v24.19.0
- npm 11.17.0
- Angular i Angular CLI 22.2.2
- TypeScript 6.0.3
- RxJS 7.8.2
- json-server 1.0.0-beta.15 (com a dependència de desenvolupament)
- Vitest 5.0.3 (per als tests)
- Git 2.55.0

## Com posar-la en marxa

```bash
git clone https://github.com/jonamk6gti/ioc-angular-gestor-tasques-jonathan.git
cd ioc-angular-gestor-tasques-jonathan
git switch ra3-serveis
npm install
```

Calen **dues terminals**, una per a l'API i una altra per a Angular:

```bash
# Terminal 1: l'API (http://localhost:3000)
npm run api

# Terminal 2: l'app (http://localhost:4200)
ng serve
```

Si engegues Angular sense l'API, l'app ho detecta i mostra un avís vermell amb el botó **Reintentar**. Llavors pots engegar l'API i prémer el botó.

Altres comandes:

```bash
npm test        # tests (no cal tenir l'API engegada)
npm run build   # compilació de producció a dist/
```

## Branques

- `ra1-setup`: EAC1, el projecte base.
- `ra2-components`: EAC2, la interfície partida en components.
- `ra3-serveis`: EAC3, serveis HTTP, API local i formularis reactius. **És la branca que s'ha de revisar ara.**

## API local

- Fitxer de dades: `api/db.json`, amb 12 tasques a la col·lecció `tasques`.
- Script: `"api": "json-server api/db.json --port 3000"`
- URL: http://localhost:3000/tasques
- La URL només està escrita a un lloc: `src/app/config/api.config.ts`.

A les dades hi he deixat coses "brutes" a propòsit, com espais de més, categories en majúscules, hores escrites com a text o descripcions buides. Així es veu que l'adaptador fa la seva feina.

Quan crees tasques des de l'app, json-server les desa a `api/db.json`. Per tornar a les dades originals:

```bash
git checkout api/db.json
```

## Com està organitzat

```
src/app/
├── config/api.config.ts            URL de l'API
├── models/
│   ├── tasca-api.model.ts          com arriben les dades de l'API
│   └── tasca.model.ts              el model que fa servir l'app
├── adapters/tasca.adapter.ts       passa d'un model a l'altre i neteja les dades
├── services/
│   ├── tasques.service.ts          GET, POST, càrrega, errors, reintent i switchMap
│   └── historial-cerques.service.ts historial de cerques a localStorage
├── validators/te-resultats.validator.ts  validador asíncron
└── components/
    ├── filtres-tasques/            formulari reactiu de cerca + historial
    ├── nova-tasca/                 formulari reactiu per crear tasques (POST)
    ├── tasca-llista/               llista i comptador
    ├── tasca-targeta/              targeta de cada tasca
    ├── tasca-detall/               panell de detall
    └── categoria-etiqueta/         etiqueta de categoria
```

### Serveis

- **TasquesService**: és l'únic que fa servir `HttpClient`. Té `obtenirTasques()` (GET), `crear()` (POST), `cercar()`, `reintentar()` i `comptarResultats()`. L'estat el passa a la vista amb signals: `tasques`, `carregant` i `error`. El `switchMap` és al flux de cerques, i serveix perquè si llances una cerca nova es cancel·li la que encara no ha acabat.
- **HistorialCerquesService**: guarda les 5 últimes cerques a localStorage, amb la clau `gestor-tasques.historial-cerques`. No repeteix un terme si és igual que l'anterior, i fa servir try/catch per si localStorage falla.

No he afegit `provideHttpClient()` perquè a Angular 22 `HttpClient` ja està disponible per defecte.

### Models i adaptador

Hi ha un model per a l'API (`TascaApi`) i un altre per a l'app (`Tasca`). L'adaptador treu els espais, converteix els números i les dates, posa valors per defecte i unifica les categories i els estats. Ho explico amb detall a [docs/models.md](docs/models.md).

### Formularis

- **Cerca** (`filtres-tasques`): el text té `minLength(3)`, `maxLength(50)` i un validador asíncron que pregunta a l'API si hi ha resultats. Té un debounce de 400 ms, missatges d'error, botó per netejar i historial.
- **Tasca nova** (`nova-tasca`): títol, categoria, data, hores, estat, descripció i si és prioritària, amb les seves validacions. En enviar-lo, fa el POST.

## Accessibilitat i mòbil

- Cada camp té el seu `label for`.
- Els errors fan servir `role="alert"`. Els missatges de "carregant", "comprovant" i el comptador fan servir `role="status"` o `aria-live`.
- Hi ha un enllaç per saltar directament al contingut i el focus és visible a tots els elements que es poden enfocar.
- Al mòbil tot va en una columna. A partir de 768 px, la llista i el detall es posen un al costat de l'altre.
- A les plantilles només faig servir `@if`, `@else` i `@for (...; track ...)`.

## Tests

Amb `npm test` passen 22 tests:

- l'adaptador (normalització de les dades)
- el servei de tasques (GET, filtre, cancel·lació amb switchMap, error amb reintent i POST), amb `HttpTestingController`
- l'historial (duplicats, límit de 5 i errors de localStorage)
- el validador asíncron
- que l'app arrenca

## Documentació

- [docs/serveis.md](docs/serveis.md)
- [docs/models.md](docs/models.md)
- [docs/formularis.md](docs/formularis.md)

## Repositori

https://github.com/jonamk6gti/ioc-angular-gestor-tasques-jonathan (branca `ra3-serveis`)
