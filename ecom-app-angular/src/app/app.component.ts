import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SessionService } from './security/session.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent {
  constructor(public readonly session: SessionService, public readonly router: Router,
              public readonly route: ActivatedRoute) {}

  get isHome(): boolean {
    return this.router.url.split('?')[0] === '/';
  }

  login(): void {
    void this.session.login().catch(() => { this.session.error = 'La connexion a échoué. Réessayez.'; });
  }

  logout(): void {
    void this.session.logout().catch(() => { this.session.error = 'La déconnexion a échoué. Réessayez.'; });
  }
}
