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

Les clients applicatifs sont distincts. Leurs paramètres sont visibles dans les captures du [client Angular](screenshots/03b-keycloak-client-angular.png) et du [client confidentiel](screenshots/03c-keycloak-client-service.png).

![Clients du realm](screenshots/03-keycloak-clients.png)

`user1` possède `USER` ; `user2` possède `USER` et `ADMIN`. Le compte de service possède seulement `USER`. Les mots de passe locaux ont été définis hors du dépôt et ne sont pas exportés. Après un nouvel import, il faut les définir dans **Users → Credentials**, avec **Temporary** désactivé. Le rôle `ADMIN` de l'application ne donne pas accès à l'administration de Keycloak.

![Utilisateurs](screenshots/04-keycloak-users.png)
![Rôles du realm](screenshots/05-keycloak-roles.png)

Les affectations ont été vérifiées dans la console : [user1](screenshots/06-keycloak-user1-roles.png) et [user2](screenshots/07-keycloak-user2-roles.png).

## 10. Références

- [Dépôt du professeur Mohamed Youssfi](https://github.com/mohamedYoussfi/spring-angular-keycloak-master-IIBDCC).
- Vidéos : [Keycloak](https://www.youtube.com/watch?v=GkdfhMiok3c), [Spring et Angular](https://www.youtube.com/watch?v=33B_nQgQaSs), [OpenFeign sécurisé](https://www.youtube.com/watch?v=YQRYMKbfJTA). Les trois transcriptions ont été lues intégralement avant le développement.
- Dépôts complémentaires consultés : [Yousef ELHAID](https://github.com/ELHAIDYousef/spring-angular-keycloak-oauth2-oidc) et [Zouhari](https://github.com/zouharidyaeerrahmane/Securite-des-systemes-distribues-Oauth2-OIDC-Keycloak). Aucune capture ni copie intégrale de ces projets n'est utilisée. Aucune licence de redistribution n'a été trouvée dans ces dépôts ; le code de cette réalisation est écrit pour le TP.
