import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { PreloadAllModules, provideRouter, withPreloading } from '@angular/router';
import { routes } from './app.routes';

registerLocaleData(localeCa);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // PreloadAllModules: quan l'app ja ha arrencat, el router descarrega en segon pla
    // els chunks lazy (estadístiques i gestió). Així el primer cop que hi entro ja hi són
    // i no s'ha d'esperar, però tampoc fan més gran la càrrega inicial.
    provideRouter(routes, withPreloading(PreloadAllModules)),
    { provide: LOCALE_ID, useValue: 'ca' }
  ]
};
