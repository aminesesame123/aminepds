# Documentation : Gateway Service

## Rôle
Point d'entrée unique de la plateforme. Gère le routage, la sécurité globale, et la documentation OpenAPI agrégée.

## Configuration (application.yml)
- **Port** : 8080
- **Routage Dynamique** : Utilise `lb://` via Eureka.
- **Routage Statique (Clean URLs)** :
    - `/api/auth/**` -> `auth-service` (StripPrefix=2)
    - `/api/patients/**` -> `patient-service` (StripPrefix=2)
    - `/api/medical-records/**` -> `medical-record-service` (StripPrefix=2)

> [!IMPORTANT]
> Le filtre **StripPrefix=2** est utilisé pour transformer `/api/auth/register` en `/register` avant de l'envoyer au service final. Cela permet une gestion plus souple des chemins dans les microservices.

## Sécurité (SecurityConfig.java)
- **OAuth2** : Resource Server configuré avec Keycloak.
- **Autorisations** :
    - `/api/admin/**` : `ROLE_ADMIN`
    - `/api/patients/**` : `ROLE_PATIENT`, `ROLE_ADMIN`, `ROLE_DOCTOR`
    - `/api/doctors/**` : `ROLE_DOCTOR`, `ROLE_ADMIN`
    - Swagger & Health : Public (`permitAll()`)

## Documentation (Swagger UI)
- **Lien central** : [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- Agrège l'OpenAPI de tous les services enregistrés.
