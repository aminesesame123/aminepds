# Documentation : Patient Service

## Rôle
Gestion des informations personnelles des patients et de leurs rendez-vous médicaux.

## Entités UML (JPA)
- **Patient** : Informations de base (nom, prénom, adresse, téléphone, date de naissance). Lié à un `userId` du service Auth.
- **RendezVous** : Date, motif, statut (PREVU, ANNULE, TERMINE). Lié à un `Patient`.

## Configuration
- **Port** : 8082
- **DB** : PostgreSQL (`medinsight` db)
- **IAM** : Resource Server lié à Keycloak.

## API Endpoints (Gateway Context: /api/patients/**)
- **Profils** : `GET /` (Mappé à `/api/patients/` via Gateway).
- **Rendez-vous** : `GET /appointments` (Mappé à `/api/patients/appointments` via Gateway).

## Routage Gateway
- **Docs (Direct)** : [http://localhost:8082/v3/api-docs](http://localhost:8082/v3/api-docs)
- **Swagger UI** : Accéder via le port `8080` de la Gateway.
