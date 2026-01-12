# Documentation : Discovery Service

## Rôle
Service de découverte (Service Registry) permettant aux microservices de s'enregistrer et de se localiser dynamiquement.

## Configuration (application.yml)
- **Port** : 8761
- **Eureka Server** : Activé via `@EnableEurekaServer`

## Points d'accès clés
- **Dashboard UI** : [http://localhost:8761](http://localhost:8761)
- **API Apps** : `/eureka/apps` (Liste des services enregistrés)

## Docker
- **Image** : `discovery-service` (basée sur `eclipse-temurin:17-jdk`)
- **Mémoire recommandée** : 512MB
