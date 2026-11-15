# Formularis

L'app té dos formularis i tots dos són reactius (`ReactiveFormsModule`).

## 1. Formulari de cerca

Fitxers: `src/app/components/filtres-tasques/` (component `FiltresTasques`)

### Camps i validacions

| Camp | Control | Validacions |
|---|---|---|
| Text de cerca | `text` | Síncrones: `Validators.minLength(3)` i `Validators.maxLength(50)`. Asíncrona: `teResultatsValidator`. |
| Categoria | `categoria` | Cap. Si està buida, vol dir "totes". |

El text pot quedar buit. En aquest cas es mostren totes les tasques.

### Validador asíncron

Fitxer: `src/app/validators/te-resultats.validator.ts`

`teResultatsValidator(servei)` pregunta a l'API, a través de `TasquesService.comptarResultats()`, quantes tasques contenen el text. Si no n'hi ha cap, torna l'error `senseResultats`.

- Si el text té menys de 3 caràcters, no fa la petició. Aquest cas ja el cobreix el `minLength`.
- Abans de consultar espera 400 ms amb un `timer`. Si l'usuari torna a escriure, Angular cancel·la la validació anterior, i així només es consulta l'API quan para d'escriure.
- Si l'API falla, torna `null` per no bloquejar el formulari. L'error ja el mostra el banner.

### Debounce i enviament

Al constructor del component escolto `form.valueChanges` amb aquest flux:

```
valueChanges -> debounceTime(400) -> switchMap(espero que la validació deixi d'estar PENDING) -> filter(vàlid) -> emeto (aplicar)
```

El component pare rep l'event `aplicar` i crida `TasquesService.cercar()`. Per no repetir la mateixa cerca dues vegades, guardo l'última que he enviat.

### Missatges

Només surten quan l'usuari ha tocat el camp (`dirty` o `touched`):

- Massa curt: "ha de tenir com a mínim 3 caràcters" (`role="alert"`).
- Validant: "Comprovant a l'API si hi ha resultats…" (`role="status"`).
- Sense resultats: "No hi ha cap tasca a l'API que contingui…" (`role="alert"`).
- Vàlid: "✓ Hi ha tasques que contenen…" (`role="status"`).

El botó **Cercar** queda deshabilitat mentre el formulari és invàlid o s'està validant. El botó **Netejar cerca** buida el formulari i torna a mostrar totes les tasques.

### Historial de cerques

Fitxer: `src/app/services/historial-cerques.service.ts`

- Clau de localStorage: `gestor-tasques.historial-cerques`. Hi guardo un array JSON de textos.
- Es desa quan l'usuari confirma la cerca amb el botó **Cercar** o amb Enter. No ho faig mentre escriu, perquè si no l'historial s'ompliria de paraules a mitges ("jso", "json"...).
- Només guardo els termes vàlids, perquè el botó Cercar no funciona si el formulari és invàlid.
- Si el terme és igual que l'últim desat (sense mirar majúscules), no l'afegeixo. Així evito duplicats consecutius.
- Guardo com a màxim els 5 últims.
- Es mostra sota el formulari com a botons. En fer-hi clic, el terme torna al camp i es cerca sol.
- `llegir()`, `desar()` i `esborrar()` tenen `try/catch`. Si localStorage no funciona o té dades estranyes, l'app continua sense historial i no peta.

## 2. Formulari de tasca nova

Fitxers: `src/app/components/nova-tasca/` (component `NovaTasca`)

Fa servir `FormBuilder.nonNullable.group`.

| Camp | Validacions |
|---|---|
| `titol` | `required`, `minLength(3)` i `maxLength(80)` |
| `categoria` | `required` |
| `dataLimit` | `required` |
| `horesEstimades` | `required`, `min(0.5)` i `max(100)` |
| `estat`, `descripcio`, `prioritaria` | opcionals |

En enviar, crida `TasquesService.crear()`, que fa el POST. Mostra "Desant…" mentre espera, un missatge verd si va bé i un de vermell si falla.

## Tests

- `src/app/validators/te-resultats.validator.spec.ts`
- `src/app/services/historial-cerques.service.spec.ts`
