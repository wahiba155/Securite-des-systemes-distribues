import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { APP_INITIALIZER, LOCALE_ID, NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { KeycloakAngularModule } from 'keycloak-angular';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { SessionService } from './security/session.service';
import { ProductsComponent } from './ui/products/products.component';
import { OrdersComponent } from './ui/orders/orders.component';
import { OrderDetailsComponent } from './ui/order-details/order-details.component';

registerLocaleData(localeFr);

function initializeSession(session: SessionService): () => Promise<void> {
  return () => session.initialize();
}

@NgModule({
  declarations: [AppComponent, ProductsComponent, OrdersComponent, OrderDetailsComponent],
  imports: [BrowserModule, HttpClientModule, KeycloakAngularModule, AppRoutingModule],
  providers: [
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    { provide: APP_INITIALIZER, useFactory: initializeSession, deps: [SessionService], multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
