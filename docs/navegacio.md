# Navegació i arquitectura (EAC4)

Aquí explico com està muntada la navegació de l'app, com he repartit les carpetes i per què.

## Mapa de rutes

Totes les rutes són a `src/app/app.routes.ts`. La secció de gestió té el seu fitxer propi, `src/app/features/gestio/gestio.routes.ts`.

| Path | Què hi ha | Tipus | Protecció |
|---|---|---|---|
| `''` | Redirigeix a `/tasques` | Redirecció | No |
| `/tasques` | Catàleg i cerca (`TasquesPage`) | Eager | No |
| `/tasques/:id` | Detall d'una tasca (`TascaDetallPage`) | Eager, amb paràmetre | No |
| `/estadistiques` | Resum de les tasques (`EstadistiquesPage`) | Lazy (`loadComponent`) | No |
| `/login` | Inici de sessió (`LoginPage`) | Eager | No |
| `/gestio` | Inici de la gestió (`GestioIniciPage`) | Lazy (`loadChildren`) | `authGuard` |
| `/gestio/nova` | Formulari de tasca nova (`NovaTascaPage`) | Lazy (`loadChildren` + `loadComponent`) | `authGuard` |
| `**` | Qualsevol altra URL torna a `/tasques` | Comodí | No |

### Estat a la URL (queryParams)

- Catàleg: `?q=` (text de cerca) i `?categoria=`. Exemple: `/tasques?q=angular&categoria=Estudi`.
- Detall: `?tab=` amb `resum`, `planificacio` o `estat`. Exemple: `/tasques/3?tab=planificacio`.
- Login: `?returnUrl=` amb la ruta protegida on volia anar. Exemple: `/login?returnUrl=%2Fgestio%2Fnova`.

### Fil d'Ariadna

Cada ruta porta un text a `data.breadcrumb`. El component `fil-ariadna` recorre l'arbre de rutes actiu després de cada `NavigationEnd` i en fa les molles. Si el text porta `:id`, el canvio pel paràmetre real, i així surt "Inici › Tasques › Tasca #3".

### Ruta protegida

- Servei: `src/app/services/auth.service.ts`. L'usuari va en un `signal` i es desa a `sessionStorage`.
- Guard: `src/app/guards/auth.guard.ts`, de tipus `CanActivateFn`. Sense sessió torna un `UrlTree` cap a `/login?returnUrl=...`.
- El login només accepta `returnUrl` que comencin per `/` (i no per `//`), perquè ningú pugui fer un enllaç que porti a una altra web.
- Credencials de prova: usuari `admin`, contrasenya `angular22`.

### Lazy loading i preloading

- `/estadistiques` es carrega amb `loadComponent`.
- `/gestio` es carrega amb `loadChildren`, i dins seu cada pàgina torna a ser `loadComponent`.
- A `app.config.ts` hi ha `provideRouter(routes, withPreloading(PreloadAllModules))`. Quan l'app ja ha arrencat, es descarreguen en segon pla els chunks lazy.
- He protegit `/gestio` amb `canActivate` i no amb `canMatch`. Amb `canMatch` el preloading no la descarregaria fins a tenir sessió. Així el codi es baixa igualment, però sense sessió no s'hi pot entrar.

## Mapa de carpetes

```
src/app/
├── app.component.*            esquelet: capçalera, menú, fil d'Ariadna i <router-outlet>
├── app.config.ts              provideRouter + withPreloading(PreloadAllModules)
├── app.routes.ts              mapa de rutes principal
├── config/
│   └── api.config.ts          URL de l'API
├── models/
│   ├── tasca.model.ts         model intern
│   ├── tasca-api.model.ts     com arriben les dades de l'API
│   └── usuari.model.ts        usuari de la sessió simulada
├── adapters/
│   └── tasca.adapter.ts       API -> model intern i al revés
├── services/
│   ├── tasques.service.ts     HTTP, cerca, càrrega i errors
│   ├── historial-cerques.service.ts
│   └── auth.service.ts        autenticació simulada amb signal
├── guards/
│   └── auth.guard.ts          CanActivateFn amb returnUrl
├── validators/
│   └── te-resultats.validator.ts
├── components/                peces reutilitzables, sense rutes
│   ├── navegacio-principal/   menú amb routerLinkActive
│   ├── fil-ariadna/           breadcrumbs
│   ├── filtres-tasques/       formulari de cerca
│   ├── tasca-llista/          llista de tasques
│   ├── tasca-targeta/         targeta d'una tasca
│   └── categoria-etiqueta/
├── pages/                     una carpeta per pantalla amb ruta pròpia
│   ├── tasques/               /tasques
│   ├── tasca-detall/          /tasques/:id
│   ├── login/                 /login
│   └── estadistiques/         /estadistiques (lazy)
│       └── grafic-categories/ gràfic que es carrega amb @defer
└── features/
    └── gestio/                secció lazy i protegida
        ├── gestio.routes.ts   rutes de la secció (loadChildren)
        ├── pages/
        │   ├── gestio-inici/  /gestio
        │   └── nova-tasca/    /gestio/nova
        └── components/
            └── nova-tasca/    formulari de tasca nova (només el fa servir la gestió)
```

## Decisions

- **Pàgines i components separats.** Les pàgines (`pages/`, `features/*/pages/`) són les que coneixen el router: llegeixen `ActivatedRoute`, criden `Router` i parlen amb els serveis. Els components de `components/` només reben dades amb `@Input` i avisen amb `@Output`, així els puc fer servir a qualsevol lloc.
- **La gestió és una "feature".** Tot el que només es fa servir a la zona privada (rutes, pàgines i el formulari de tasca nova) és dins de `features/gestio`. Així queda tot al mateix chunk lazy i no carrega el bundle inicial.
- **Catàleg i detall eager.** Són el que veu tothom en entrar, per tant no té sentit fer-los lazy i fer esperar l'usuari.
- **La URL mana.** La cerca i la pestanya del detall es llegeixen de la URL, i el formulari només canvia la URL. Així no hi ha dos estats que es puguin desincronitzar.
- **App buida.** L'`App` ja no té lògica de tasques: només pinta l'esquelet i el `router-outlet`.
