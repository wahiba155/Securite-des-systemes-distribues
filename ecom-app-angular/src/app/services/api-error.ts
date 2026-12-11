import { HttpErrorResponse } from '@angular/common/http';

export function apiErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return 'La session a expiré. Reconnectez-vous avec Keycloak.';
  switch (error.status) {
    case 0: return 'Le service est inaccessible. Vérifiez son démarrage puis réessayez.';
    case 401: return 'La session a expiré. Reconnectez-vous avec Keycloak.';
    case 403: return "Vous n'avez pas les permissions nécessaires pour cette ressource.";
    case 404: return 'La ressource demandée est introuvable.';
    case 502: return 'Un produit de cette commande est introuvable dans Inventory.';
    case 503: return 'Inventory est indisponible. Réessayez dans quelques instants.';
    default: return 'Le chargement a échoué. Réessayez dans quelques instants.';
  }
}
