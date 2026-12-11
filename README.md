# Sécurisation d'une architecture microservices avec Spring Boot, Angular et Keycloak

## 1. Objectif du TP

Sécuriser deux microservices et un frontend Angular avec Keycloak. Distinguer l'authentification, les autorisations et la transmission d'un JWT entre services.

## 2. Technologies utilisées

Java 21, Spring Boot 3.2.2, Spring Security OAuth2 Resource Server, Spring Data JPA, H2, Lombok, Maven, Spring Cloud OpenFeign 2023.0.0, Angular 17 et Bootstrap. Keycloak 19.0.3 fonctionne avec Java 17, uniquement en local pour ce TP.

## 3. Architecture du projet

```text
Navigateur → Angular :4200 → Inventory :8087
                         → Order :8088 → Inventory (OpenFeign + JWT)
          ↔ Keycloak :8080 (Authorization Code + PKCE)
```

Il n'y a ni Gateway, ni Discovery, ni Config Server. Le projet reprend l'organisation entities, repository, security, web, restclients et ui du cours.

## 4. Partie 1 : Configuration de Keycloak

Le realm `ecom-realm` est importable depuis `keycloak/realm-export.json`, sans secret. Il sépare le client public Angular (`ecom-client-ang`, Standard Flow avec PKCE S256), le client public pédagogique (`ecom-postman`, Direct Access Grants) et le client confidentiel (`ecom-service`, Service Account). Seul Angular autorise l'origine `http://localhost:4200` et les redirections sous cette adresse. Aucun secret n'est transmis au frontend.

Keycloak 19.0.3 a été téléchargé et démarré sur l'interface locale. La console confirme la version installée et le realm importé.

![Console d'administration](screenshots/01-keycloak-admin.png)
![Realm ecom-realm](screenshots/02-keycloak-realm.png)

Les clients applicatifs sont distincts. Leurs paramètres sont visibles dans les captures du [client Angular](screenshots/03b-keycloak-client-angular.png), du [client confidentiel](screenshots/03c-keycloak-client-service.png) et des [redirections et origines autorisées](screenshots/03d-keycloak-redirections-origines.png).

![Clients du realm](screenshots/03-keycloak-clients.png)

`user1` possède `USER` ; `user2` possède `USER` et `ADMIN`. Le compte de service possède seulement `USER`. Les mots de passe locaux ont été définis hors du dépôt et ne sont pas exportés. Après un nouvel import, il faut les définir dans **Users → Credentials**, avec **Temporary** désactivé. Le rôle `ADMIN` de l'application ne donne pas accès à l'administration de Keycloak.

![Utilisateurs](screenshots/04-keycloak-users.png)
![Rôles du realm](screenshots/05-keycloak-roles.png)

Les affectations ont été vérifiées dans la console : [user1](screenshots/06-keycloak-user1-roles.png) et [user2](screenshots/07-keycloak-user2-roles.png).

Les durées ont été modifiées : Access Token de 5 à 2 minutes, inactivité SSO de 30 à 15 minutes, durée maximale SSO de 10 heures à 1 heure. La rotation du Refresh Token est activée, sans réutilisation. Ces valeurs sont conservées dans l'export.

![Paramètres des tokens](screenshots/08-keycloak-tokens.png)
![Paramètres des sessions](screenshots/09-keycloak-sessions.png)

## 5. Tests d'authentification avec Postman

Les requêtes ont été envoyées dans Postman Desktop, en client léger local sans compte connecté. Le point d'obtention des tokens est `POST http://localhost:8080/realms/ecom-realm/protocol/openid-connect/token`, avec un corps `x-www-form-urlencoded`.

| Flux | Paramètres | Résultat observé |
| --- | --- | --- |
| `password` | `client_id=ecom-postman`, `username`, `password`, `scope=openid profile email` | 200, Access Token, Refresh Token et ID Token |
| `refresh_token` | `client_id=ecom-postman`, `refresh_token` | 200, nouveaux tokens |
| `client_credentials` | `client_id=ecom-service`, `client_secret` | 200, Access Token du compte de service, sans Refresh Token |

Le visualiseur local de Postman présente les tokens décodés sans leurs valeurs brutes. L'Access Token observé est signé en RS256 ; sa signature a également été vérifiée au terminal avec la clé publique JWKS. Les claims `iss`, `sub`, `iat`, `exp`, `azp`, `aud`, `scope` et `realm_access.roles` identifient l'émetteur, l'utilisateur, les dates, le client, les destinataires, les scopes et les rôles. Le Refresh Token est signé en HS256 et ne porte pas les rôles applicatifs. Son renouvellement est validé par Keycloak, pas par les microservices.

![Authentification par mot de passe et décodage local des deux JWT](screenshots/10-postman-password-jwt.png)

Le renouvellement et le compte de service ont été testés séparément.

![Authentification par Refresh Token](screenshots/11-postman-refresh.png)
![Authentification par Client Credentials](screenshots/12-postman-client-credentials.png)

L'Access Token autorise l'accès aux API ; le Refresh Token permet d'en obtenir un nouveau ; l'ID Token décrit l'identité pour le client OIDC. Aucun token n'a été envoyé à un décodeur externe. Les scripts de visualisation sont temporaires et ne sont pas conservés dans ce dépôt.

Contrôles complémentaires au terminal : `expires_in` passe bien de 300 à 120 secondes ; un Refresh Token déjà utilisé est refusé (`400 invalid_grant`). Avec une durée maximale SSO temporairement limitée à 10 secondes, Keycloak limite le Refresh Token à 10 secondes et refuse le renouvellement après 12 secondes. La durée finale a ensuite été remise à 1 heure.

## 6. Partie 2 : Sécurisation de l'architecture microservices

Inventory Service expose `GET /api/products` et `GET /api/products/{id}`. L'entité `Product` contient `id`, `name`, `price` et `quantity`. Un `CommandLineRunner` insère Computer, Printer et Smart Phone dans H2 avec des UUID stables. La récupération des trois produits et d'un produit par UUID a été vérifiée sur le service démarré.

La chaîne Spring Security est sans session (`STATELESS`). Le serveur de ressources vérifie la signature, l'émetteur, l'expiration et l'audience `ecom-api`. `JwtAuthConverter` conserve les scopes et transforme `realm_access.roles` en autorités, sans préfixe `ROLE_`, comme dans le cours. Le CORS n'autorise que `http://localhost:4200`. La console H2 n'est activée que dans le profil `dev` et le serveur écoute uniquement sur la boucle locale.

| API | Autorité nécessaire |
| --- | --- |
| `GET /api/products` | `ADMIN` |
| `GET /api/products/{id}` | `USER` |

Postman confirme la liste avec `user2` et le détail avec `user1`.

![Catalogue sécurisé](screenshots/13-postman-inventory-products.png)
![Produit par UUID](screenshots/14-postman-product-by-id.png)

Les refus ont aussi été vérifiés : [401 sans token](screenshots/15-postman-sans-token.png), [401 avec un token invalide](screenshots/16-postman-token-invalide.png) et [403 pour user1 sur le catalogue](screenshots/17-postman-role-insuffisant.png). Au terminal, un produit absent donne 404, l'ID Token est refusé et une origine CORS étrangère est rejetée.

Les contrôles supplémentaires refusent également un JWT signé sans l'audience attendue, un JWT altéré et un JWT réellement expiré. Le dernier essai tient compte de la tolérance d'horloge de 60 secondes de Spring Security.

Order Service gère `Order` (`id`, `date`, `state`, `productItems`) et `ProductItem` (`id`, `productId`, `price`, `quantity`, `order`). La table s'appelle `orders`, pour éviter le mot réservé SQL `order`. Les états sont `PENDING`, `CONFIRMED` et `CANCELED`. Quatre commandes sont initialisées ; tous leurs UUID de produit correspondent à ceux vérifiés dans Inventory. Les réponses passent par des DTO simples pour éviter les cycles de sérialisation JPA.

`GET /api/orders` et `GET /api/orders/{id}` nécessitent `USER`. Order applique les mêmes vérifications JWT, CORS et sessions qu'Inventory. Les contrôles ont confirmé 200 avec `user1`, 401 sans token ou avec un token invalide et 404 pour une commande absente. Un compte de vérification sans rôle applicatif a obtenu 403, puis a été supprimé.

Les refus d'Order ont été capturés dans Postman : [sans authentification](screenshots/20-postman-orders-sans-token.png) et [sans rôle USER](screenshots/21-postman-orders-role-insuffisant.png). Les statuts affichés ont été contrôlés après chaque envoi.

OpenFeign appelle Inventory pour enrichir les commandes avec les informations des produits. `FeignInterceptor` vérifie le type `JwtAuthenticationToken` et relaie le Bearer de l'utilisateur. Un cache limité à la requête évite de demander plusieurs fois le même produit : la liste des quatre commandes nécessite trois appels produits. Un contrôle réseau temporaire, qui transmettait les vraies réponses d'Inventory, a comparé l'empreinte SHA-256 du header entrant et des trois headers sortants : ils sont identiques. Aucun JWT n'est journalisé.

La liste et le détail ont été vérifiés avec `user1`, dont les droits sont conservés jusqu'à Inventory.

![Commandes enrichies par OpenFeign](screenshots/18-postman-orders-feign.png)
![Détail d'une commande et produits distants](screenshots/19-postman-order-details-feign.png)

En arrêtant réellement Inventory, Order répond 503 avec un message clair, sans produit inventé. Inventory a ensuite été relancé et les appels ont été vérifiés à nouveau.

![Erreur réelle lorsque Inventory est indisponible](screenshots/22-postman-inventory-indisponible.png)

Comme dans la solution finale de la troisième vidéo, il n'y a pas d'appel réseau au démarrage d'Order : les UUID des données initiales sont connus. Le Service Account sert ici aux tests OAuth2 ; aucun secret serveur n'est nécessaire pour relayer le token de l'utilisateur.

## 7. Résultats de l'application

Le frontend utilise Angular 17.3.12 avec des modules, TypeScript 5.4.5 et Bootstrap 5.3.8. La compilation et l'affichage initial ont été vérifiés sous Node 20.20 et Chrome. Aucune dépendance de test n'est ajoutée.

`keycloak-angular 15.1.0` accepte Angular 17 et `keycloak-js 19.0.3` dans ses dépendances compatibles. Cette combinaison a été vérifiée avec le serveur Keycloak 19.0.3. L'initialisation utilise `APP_INITIALIZER` et `check-sso`, avec la page de retour SSO silencieuse. Le navigateur a bien utilisé Authorization Code et PKCE `S256`.

La connexion reste sur le formulaire Keycloak, sans formulaire d'authentification développé dans Angular.

![Connexion Keycloak de l'application](screenshots/23-angular-login.png)

Les deux comptes ont été testés. Le profil et les rôles s'affichent après connexion ; Logout termine la session et ramène à l'accueil. Les jetons restent en mémoire dans l'adaptateur, pas dans le stockage persistant du navigateur.

![Session de user1](screenshots/24-angular-user.png)
![Session de user2 administrateur](screenshots/28-angular-admin.png)
![Retour après déconnexion](screenshots/30-angular-logout.png)

Les routes sont protégées par `AuthGuard`. `user1` voit les commandes et leurs détails ; `user2` voit également le catalogue. Le menu Produits est masqué pour `USER`, et l'accès direct à `/products` est refusé sans envoyer de requête au catalogue. Les mêmes règles restent appliquées côté backend.

Le catalogue affiche les données réelles d'Inventory. La liste des commandes et le détail utilisent les réponses d'Order, enrichies par OpenFeign. Le calcul des montants affichés a été comparé aux valeurs de l'API.

![Produits avec user2](screenshots/25-angular-products.png)
![Commandes avec user1](screenshots/26-angular-orders.png)
![Détail et total d'une commande](screenshots/27-angular-order-details.png)

L'interface refuse une route non autorisée sans se substituer à la sécurité du backend.

![Route Produits refusée pour user1](screenshots/29-angular-acces-refuse.png)

L'intercepteur fourni par `keycloak-angular` ajoute le Bearer uniquement aux requêtes GET vers les deux API autorisées. Il renouvelle le token lorsqu'il reste moins de 20 secondes. Un essai avec un Access Token Angular temporairement limité à 30 secondes a confirmé un renouvellement `refresh_token` HTTP 200 et l'envoi du nouveau Bearer sur la requête suivante. Le réglage a ensuite été supprimé pour revenir aux 120 secondes du realm. Un appel du même `HttpClient` au véritable endpoint de découverte Keycloak n'envoyait aucun header Authorization.

Les deux parcours utilisateur, les déconnexions et l'affichage à 390 pixels de large ont été vérifiés dans Chrome, sans erreur JavaScript. Les chargements et les erreurs des API sont affichés explicitement, sans données de remplacement.

## 8. Exécution du projet

Prérequis : Java 21 pour les microservices, Java 17 pour Keycloak 19.0.3, Node 20 et npm. Le Maven Wrapper télécharge Maven 3.9.9 au premier lancement. Les commandes suivantes utilisent PowerShell, depuis la racine du projet. Adapter les chemins des JDK et de Keycloak. Node 20 doit être actif dans le terminal Angular ; les scripts npm utilisent le CLI Angular 17 local, pas le CLI global.

**1. Keycloak — terminal dédié, Java 17.** Télécharger la [distribution 19.0.3](https://github.com/keycloak/keycloak/releases/tag/19.0.3) hors du projet, puis importer le realm :

```powershell
$env:JAVA_HOME = 'C:\outils\jdk-17'
$env:KEYCLOAK_HOME = 'C:\outils\keycloak-19.0.3'
$env:KEYCLOAK_ADMIN = 'admin'
$password = Read-Host 'Mot de passe administrateur local' -AsSecureString
$env:KEYCLOAK_ADMIN_PASSWORD = [Net.NetworkCredential]::new('', $password).Password
New-Item -ItemType Directory -Force "$env:KEYCLOAK_HOME\data\import" | Out-Null
Copy-Item .\keycloak\realm-export.json "$env:KEYCLOAK_HOME\data\import\ecom-realm.json"
& "$env:KEYCLOAK_HOME\bin\kc.bat" start-dev --http-host=127.0.0.1 --http-port=8080 --import-realm
```

Ouvrir `http://localhost:8080/admin/`. Pour une nouvelle installation, définir les mots de passe de `user1` et `user2` dans **Users → Credentials**, avec **Temporary** désactivé. Le secret de `ecom-service` se lit dans **Clients → ecom-service → Credentials**, uniquement pour les tests manuels. Un realm déjà présent n'est pas écrasé au démarrage. L'import du fichier final a aussi été testé sur une seconde instance vierge de Keycloak 19.0.3 : clients, utilisateurs, affectations et paramètres des tokens sont correctement recréés, sans mot de passe exporté.

**2. Inventory — terminal Java 21.** Attendre le démarrage de Keycloak, puis compiler les deux services et lancer Inventory :

```powershell
$env:JAVA_HOME = 'C:\outils\jdk-21'
.\mvnw.cmd clean package
& "$env:JAVA_HOME\bin\java.exe" -jar .\inventory-service\target\inventory-service-1.0.0-SNAPSHOT.jar --spring.profiles.active=dev
```

**3. Order — autre terminal Java 21**, après Inventory :

```powershell
$env:JAVA_HOME = 'C:\outils\jdk-21'
& "$env:JAVA_HOME\bin\java.exe" -jar .\order-service\target\order-service-1.0.0-SNAPSHOT.jar --spring.profiles.active=dev
```

**4. Angular — terminal Node 20**, après les deux services :

```powershell
cd ecom-app-angular
npm.cmd ci
npm.cmd start
```

Ouvrir `http://localhost:4200/`. `user1` consulte les commandes ; `user2` consulte aussi les produits. Les ports sont 8080, 8087, 8088 et 4200. Les bases H2 en mémoire sont réinitialisées au redémarrage. Les consoles locales `/h2-console` utilisent `jdbc:h2:mem:products-db` et `jdbc:h2:mem:orders-db` ; omettre le profil `dev` pour les désactiver.

Pour compiler le frontend : `npm.cmd run build`. Les compilations Maven et Angular réussissent. Angular signale les dépendances CommonJS de l'ancien adaptateur Keycloak et un sélecteur Bootstrap ignoré par l'optimiseur ; ces avertissements ne bloquent pas la compilation ni les parcours vérifiés. Ces versions anciennes sont conservées pour le TP, pas pour une application exposée en production.

Les adaptations par rapport au dépôt du professeur restent limitées : UUID stables au lieu de `P01/P02/P03`, trois états demandés (sans `EXECUTED`), DTO pour les commandes, audience JWT vérifiée, CORS restreint et H2 réservé au profil local. Les packages utilisent `ma.enset` et `repository` plutôt que la faute `repsoitories`. Les clients OAuth2 sont séparés. Les dépendances Config, Eureka et Swagger ainsi que le composant Customers de démonstration ne sont pas ajoutés, car ils ne sont pas nécessaires à l'énoncé.

## 9. Conclusion

Ce TP met en pratique l'authentification centralisée, la validation des JWT et les autorisations selon les rôles. Il montre comment conserver l'identité de l'utilisateur lors d'un appel entre deux microservices, sans partager de secret avec Angular.

## 10. Références

- [Dépôt du professeur Mohamed Youssfi](https://github.com/mohamedYoussfi/spring-angular-keycloak-master-IIBDCC).
- Vidéos : [Keycloak](https://www.youtube.com/watch?v=GkdfhMiok3c), [Spring et Angular](https://www.youtube.com/watch?v=33B_nQgQaSs), [OpenFeign sécurisé](https://www.youtube.com/watch?v=YQRYMKbfJTA). Les trois transcriptions ont été lues intégralement avant le développement.
- Dépôts complémentaires consultés : [Yousef ELHAID](https://github.com/ELHAIDYousef/spring-angular-keycloak-oauth2-oidc) et [Zouhari](https://github.com/zouharidyaeerrahmane/Securite-des-systemes-distribues-Oauth2-OIDC-Keycloak). Aucune capture ni copie intégrale de ces projets n'est utilisée. Aucune licence de redistribution n'a été trouvée dans ces dépôts ; le code de cette réalisation est écrit pour le TP.
- Compatibilité : [Angular et Node/TypeScript](https://angular.dev/reference/versions), [dépendances de keycloak-angular 15.1.0](https://github.com/mauriciovigolo/keycloak-angular/blob/v15.1.0/projects/keycloak-angular/package.json). Les scripts Maven Wrapper générés conservent leurs notices et leur [licence Apache 2.0](.mvn/wrapper/LICENSE).
