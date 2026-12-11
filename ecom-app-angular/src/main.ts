import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';

platformBrowserDynamic().bootstrapModule(AppModule).catch(() => {
  document.body.textContent = "L'application n'a pas pu démarrer. Vérifiez que Keycloak est accessible, puis rechargez la page.";
});
