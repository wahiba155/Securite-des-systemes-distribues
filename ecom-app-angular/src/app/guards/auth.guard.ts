import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { KeycloakAuthGuard } from 'keycloak-angular';
import { SessionService } from '../security/session.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard extends KeycloakAuthGuard {
  constructor(router: Router, private readonly session: SessionService) {
    super(router, session.keycloak);
  }

  async isAccessAllowed(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean | UrlTree> {
    if (!this.session.available) return this.router.parseUrl('/');
    if (!this.authenticated) {
      await this.session.login(state.url);
      return false;
    }
    const roles: string[] = route.data['roles'] ?? [];
    return roles.every(role => this.session.hasRole(role))
      ? true
      : this.router.createUrlTree(['/'], { queryParams: { acces: 'refuse' } });
  }
}
