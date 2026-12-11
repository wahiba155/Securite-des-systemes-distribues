import { HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { KeycloakProfile } from 'keycloak-js';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SessionService {
  available = false;
  error = '';
  profile?: KeycloakProfile;

  constructor(public readonly keycloak: KeycloakService) {}

  async initialize(): Promise<void> {
    try {
      const authenticated = await this.keycloak.init({
        config: environment.keycloak,
        initOptions: {
          onLoad: 'check-sso',
          pkceMethod: 'S256',
          silentCheckSsoRedirectUri: window.location.origin + '/assets/silent-check-sso.html'
        },
        loadUserProfileAtStartUp: true,
        updateMinValidity: 20,
        shouldAddToken: request => this.isBackendRequest(request)
      });
      if (authenticated) this.profile = await this.keycloak.loadUserProfile();
      this.available = true;
    } catch {
      this.error = "Keycloak est inaccessible. Démarrez le serveur puis rechargez la page.";
    }
  }

  get authenticated(): boolean {
    return this.available && this.keycloak.isLoggedIn();
  }

  hasRole(role: string): boolean {
    return this.authenticated && this.keycloak.isUserInRole(role);
  }

  login(path = '/'): Promise<void> {
    return this.keycloak.login({ redirectUri: window.location.origin + path });
  }

  logout(): Promise<void> {
    return this.keycloak.logout(window.location.origin + '/');
  }

  private isBackendRequest(request: HttpRequest<unknown>): boolean {
    try {
      const url = new URL(request.url);
      return request.method === 'GET' && [environment.inventoryApi, environment.orderApi].some(api => {
        const base = new URL(api);
        return url.origin === base.origin && url.pathname.startsWith(base.pathname + '/');
      });
    } catch {
      return false;
    }
  }
}
