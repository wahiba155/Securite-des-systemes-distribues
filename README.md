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

## 10. Références

- [Dépôt du professeur Mohamed Youssfi](https://github.com/mohamedYoussfi/spring-angular-keycloak-master-IIBDCC).
- Vidéos : [Keycloak](https://www.youtube.com/watch?v=GkdfhMiok3c), [Spring et Angular](https://www.youtube.com/watch?v=33B_nQgQaSs), [OpenFeign sécurisé](https://www.youtube.com/watch?v=YQRYMKbfJTA). Les trois transcriptions ont été lues intégralement avant le développement.
- Dépôts complémentaires consultés : [Yousef ELHAID](https://github.com/ELHAIDYousef/spring-angular-keycloak-oauth2-oidc) et [Zouhari](https://github.com/zouharidyaeerrahmane/Securite-des-systemes-distribues-Oauth2-OIDC-Keycloak). Aucune capture ni copie intégrale de ces projets n'est utilisée. Aucune licence de redistribution n'a été trouvée dans ces dépôts ; le code de cette réalisation est écrit pour le TP.
