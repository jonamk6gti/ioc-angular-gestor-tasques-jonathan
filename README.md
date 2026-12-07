# Gestor de Tasques IOC

Projecte del mòdul DA2_OA01 (Programació Avançada amb Angular) de l'IOC.

## Autor

Jonathan

## Què fa l'app

És una app per organitzar les tasques del curs: estudiar, pràctiques, lliuraments, reunions i coses personals.

Les tasques venen d'una API local feta amb json-server. Les puc buscar per text i per categoria, i la cerca es queda a la URL. Puc obrir el detall de cada tasca, que té pestanyes, i veure unes estadístiques. Per crear tasques noves he d'iniciar sessió, perquè la zona de gestió està protegida.

## Versions

- Node.js v24.19.0
- npm 11.17.0
- Angular i Angular CLI 22.2.2
- Angular CDK 22.2.7
- TypeScript 6.0.3
- RxJS 7.8.2
- json-server 1.0.0-beta.15 (com a dependència de desenvolupament)
- Vitest 5.0.3 (per als tests)
- Git 2.55.0

## Com posar-la en marxa

```bash
git clone https://github.com/jonamk6gti/ioc-angular-gestor-tasques-jonathan.git
cd ioc-angular-gestor-tasques-jonathan
git switch ra4-navegacio
npm install
```

Calen **dues terminals**, una per a l'API i una altra per a Angular:

```bash
# Terminal 1: l'API (http://localhost:3000)
npm run api

# Terminal 2: l'app (http://localhost:4200)
ng serve
```

Si engegues Angular sense l'API, l'app ho detecta i mostra un avís vermell amb el botó **Reintentar**.

Altres comandes:

```bash
npm test        # tests (no cal tenir l'API engegada)
ng build        # compilació de producció a dist/
```

## Branques

- `ra1-setup`: EAC1, el projecte base.
- `ra2-components`: EAC2, la interfície partida en components.
- `ra3-serveis`: EAC3, serveis HTTP, API local i formularis reactius.
- `ra4-navegacio`: EAC4, navegació, ruta protegida, lazy loading i optimització. **És la branca que s'ha de revisar ara.**

## Mapa de rutes

| Path | Pantalla | Tipus | Protegida |
|---|---|---|---|
| `''` | Redirigeix a `/tasques` | Redirecció | No |
| `/tasques` | Catàleg i cerca (`?q=`, `?categoria=`) | Eager | No |
| `/tasques/:id` | Detall amb pestanyes (`?tab=resum`, `planificacio`, `estat`) | Eager, amb paràmetre | No |
| `/estadistiques` | Xifres i gràfic per categoria | Lazy (`loadComponent`) | No |
| `/login` | Inici de sessió (`?returnUrl=`) | Eager | No |
| `/gestio` | Inici de la zona de gestió | Lazy (`loadChildren`) | Sí |
| `/gestio/nova` | Formulari per crear una tasca | Lazy (`loadChildren`) | Sí |
| `**` | Qualsevol altra URL torna a `/tasques` | Comodí | No |

El menú principal té quatre destinacions (Tasques, Estadístiques, Gestió i Accés) i marca la ruta activa amb `routerLinkActive`. A sota hi ha un fil d'Ariadna que es construeix amb el `data.breadcrumb` de cada ruta.

L'explicació completa de la navegació i del mapa de carpetes és a [docs/navegacio.md](docs/navegacio.md).

## Ruta protegida

- Ruta: `/gestio` (i les seves filles, com `/gestio/nova`).
- **Credencials de prova: usuari `admin` i contrasenya `angular22`.**
- Servei: `src/app/services/auth.service.ts`. L'usuari va en un `signal` i es desa a `sessionStorage`, així no es perd la sessió si recarregues.
- Guard: `src/app/guards/auth.guard.ts` (`CanActivateFn`).

Com provar-ho:

1. Sense sessió, obre http://localhost:4200/gestio/nova.
2. L'app t'envia a `/login?returnUrl=%2Fgestio%2Fnova`.
3. Si poses una contrasenya incorrecta, surt un missatge d'error.
4. Amb `admin` / `angular22` tornes directament a `/gestio/nova`.

## Rendiment

### Decisions

- **OnPush.** A Angular 22 ja és el valor per defecte, però l'he declarat explícitament a tots els components de llista, de targeta i de pàgina perquè es vegi la decisió. Funciona bé perquè l'estat va en signals i les entrades (`input()`) sempre reben objectes nous: el servei mai modifica un array per dins, en crea un de nou.
- **Llista virtualitzada amb Angular CDK.** La llista de tasques (`src/app/components/tasca-llista`) fa servir `cdk-virtual-scroll-viewport` amb `*cdkVirtualFor`. Només es creen al DOM les targetes que es veuen, més unes quantes de marge. Amb les 12 tasques de l'API, al DOM n'hi ha 7. Per això les targetes tenen una alçada fixa (112 px per fila).
- **@defer.** A `/estadistiques`, el gràfic per categories va dins d'un `@defer (on viewport; prefetch on idle)`. No és el primer que es mira i al mòbil queda sota les xifres. El seu codi es baixa quan el navegador està lliure i es pinta quan arriba a la pantalla. Té `@placeholder`, `@loading` i `@error`.
- **Lazy loading i preloading.** Estadístiques i gestió es carreguen a part. Amb `withPreloading(PreloadAllModules)` es descarreguen en segon pla un cop l'app ja ha arrencat.

### Build de producció

Resultat de `ng build` (configuració de producció):

| Chunk inicial | Mida | Transferència estimada |
|---|---|---|
| main | 223.96 kB | 54.52 kB |
| chunk compartit (Angular i CDK) | 199.61 kB | 58.12 kB |
| styles | 1.50 kB | 520 bytes |
| **Total inicial** | **425.07 kB** | **113.16 kB** |

| Chunk lazy | Mida | Transferència estimada |
|---|---|---|
| nova-tasca-page | 6.41 kB | 2.36 kB |
| estadistiques-page | 3.25 kB | 1.40 kB |
| grafic-categories-component (@defer) | 2.27 kB | 1.06 kB |
| gestio-inici-page | 1.57 kB | 813 bytes |
| gestio-routes | 321 bytes | 321 bytes |

La mida en brut no canvia, però la de transferència estimada pot variar uns bytes d'un build a l'altre, perquè els noms dels fitxers porten un hash diferent.

El total inicial queda per sota del pressupost de 500 kB que hi ha a `angular.json`. Abans de posar el scroll virtual era de 372 kB. La diferència és el mòdul de scrolling del CDK, que va al bundle inicial perquè el catàleg és la primera pantalla.

## API local

- Fitxer de dades: `api/db.json`, amb 12 tasques a la col·lecció `tasques`.
- Script: `"api": "json-server api/db.json --port 3000"`
- URL: http://localhost:3000/tasques. El detall fa servir `GET /tasques/:id`.
- La URL només està escrita a un lloc: `src/app/config/api.config.ts`.

A les dades hi he deixat coses "brutes" a propòsit (espais de més, categories en majúscules, hores en text...) i l'adaptador les neteja. Quan crees tasques des de l'app, json-server les desa a `api/db.json`. Per tornar a les dades originals:

```bash
git checkout api/db.json
```

## Com està organitzat

```
src/app/
├── app.routes.ts / app.config.ts   rutes i preloading
├── config/          URL de l'API
├── models/          Tasca, TascaApi i Usuari
├── adapters/        API -> model intern
├── services/        tasques, historial de cerques i autenticació
├── guards/          authGuard
├── validators/      validador asíncron de la cerca
├── components/      peces reutilitzables (menú, fil d'Ariadna, filtres, llista, targeta, etiqueta)
├── pages/           pantalles amb ruta: tasques, tasca-detall, login, estadistiques
└── features/gestio/ secció lazy i protegida (rutes, pàgines i formulari de tasca nova)
```

El detall de cada carpeta és a [docs/navegacio.md](docs/navegacio.md).

## Accessibilitat i mòbil

- Cada camp té el seu `label for`, i els errors fan servir `role="alert"`.
- El menú i el fil d'Ariadna marquen la pàgina actual amb `aria-current="page"`, i la ruta activa no es distingeix només pel color (també va subratllada).
- La llista virtual porta `aria-setsize` i `aria-posinset`, perquè el lector de pantalla sàpiga quantes tasques hi ha en total encara que al DOM només n'hi hagi unes quantes.
- Hi ha un enllaç per saltar al contingut i el focus és visible.
- Al mòbil tot va en una columna.

## Tests

Amb `npm test` passen 26 tests: l'adaptador, el servei de tasques, l'historial, el validador asíncron, el guard i el login simulat, i que l'app arrenca amb el menú de quatre destinacions.

## Documentació

- [docs/navegacio.md](docs/navegacio.md): rutes, guard, lazy loading i mapa de carpetes (EAC4)
- [docs/serveis.md](docs/serveis.md)
- [docs/models.md](docs/models.md)
- [docs/formularis.md](docs/formularis.md)

## Repositori

https://github.com/jonamk6gti/ioc-angular-gestor-tasques-jonathan (branca `ra4-navegacio`)
