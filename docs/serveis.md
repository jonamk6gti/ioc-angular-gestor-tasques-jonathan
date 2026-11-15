# Serveis

## TasquesService

Fitxer: `src/app/services/tasques.service.ts`

És l'únic lloc de l'app que parla amb l'API. Injecta `HttpClient` amb `inject()`. No he afegit `provideHttpClient()` a `app.config.ts` perquè a Angular 22 ja està disponible per defecte.

La URL no està escrita al servei. La trec de `src/app/config/api.config.ts` (`API_ENDPOINTS.tasques` = `http://localhost:3000/tasques`).

### Mètodes

| Mètode | Què fa |
|---|---|
| `obtenirTasques()` | `GET /tasques`. Passa la resposta per `adaptarTasques()` i torna `Observable<Tasca[]>`. |
| `cercar(filtres)` | Guarda els filtres com a "última consulta" i els envia al flux de cerques. |
| `reintentar()` | Torna a enviar l'última consulta. És el que fa el botó Reintentar. |
| `crear(tasca)` | `POST /tasques`. Converteix la tasca amb `tascaPerApi()`, adapta la resposta i després recarrega la llista. |

### Estat que veu la interfície

Tot són signals de només lectura:

- `tasques()`: la llista ja adaptada i filtrada.
- `carregant()`: `true` mentre hi ha una petició en marxa. La vista mostra "Carregant tasques…" amb `role="status"`.
- `error()`: un missatge d'error o `null`. La vista mostra un banner amb `role="alert"` i el botó Reintentar.

### On és el switchMap

Al constructor del servei, al flux `cerques$`:

```
cerques$ -> tap(carregant = true) -> switchMap(filtres => GET + adaptar + filtrar + catchError) -> subscribe(actualitzo l'estat)
```

Faig servir `switchMap` perquè, si l'usuari llança una cerca nova abans que acabi l'anterior, la petició vella es cancel·la i només es queda la resposta de l'última. Així no pot passar que una resposta lenta trepitgi una de més nova.

El `catchError` va a dins del `switchMap`. Si el posés a fora, el primer error tancaria el flux i ja no funcionaria cap més cerca.

### Filtres

El filtre de text i de categoria el faig al servei (`filtrarTasques`), amb les dades ja adaptades. No uso els paràmetres de json-server perquè a l'API les categories estan escrites de maneres diferents (`"PRÀCTICA"`, `"practica"`...) i el filtre de l'API no les trobaria totes.

### Errors

`missatgeError()` tradueix l'error HTTP a un missatge entenedor. Si l'API no respon (status 0), diu que comprovis que `npm run api` està en marxa.

### Tests

`src/app/services/tasques.service.spec.ts` prova el GET amb l'adaptador, el filtre, la cancel·lació amb `switchMap`, l'error amb el reintent i el POST. Fa servir `HttpTestingController`, així que no cal tenir l'API engegada.
