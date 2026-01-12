# Documentation : Auth Service

## Rôle
Gestion des utilisateurs, de l'authentification (via Keycloak) et de l'annuaire médical.

## Entités UML (JPA)
- **Utilisateur** (Abstract) : Base avec email, nom, prenom.
- **Medecin** : Hérite `Utilisateur` + specialite, grade.
- **Patient** : Hérite `Utilisateur` + dateNaissance, adresse, telephone.
- **Administrateur** : Hérite `Utilisateur` + niveauAcces.
- **SecretaireGeneral** : Hérite `Utilisateur` + service.
- **AuditLog** : Enregistre les actions critiques.

## Configuration
- **Port** : 8081
- **DB** : PostgreSQL (`medinsight` db)
- **IAM** : Resource Server lié à Keycloak (Realm: `medinsight`).

## API Endpoints (Gateway Context: /api/auth/**)
- **Inscription** : `POST /register/patient` et `POST /register/medecin` (Mappé à `/api/auth/register/...` via Gateway).
- **Documentation (Direct)** : [http://localhost:8081/v3/api-docs](http://localhost:8081/v3/api-docs)
- **Aggregated Docs** : [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)

## Scripts
- `docker-infra/init-keycloak.py` : Initialise le royaume, les rôles, le client, et crée un utilisateur **admin** (`admin` / `KeycloakAdmin2024!`).
- `test-backend.py` : Script asynchrone pour valider l'ensemble du flux.
