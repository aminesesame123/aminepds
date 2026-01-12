# MedInsight - Plateforme de Santé Microservices

MedInsight est une plateforme de santé moderne basée sur une architecture microservices Spring Boot 3, orchestrée avec Docker et sécurisée par Keycloak.

## 🏗️ Architecture

La plateforme est composée des services suivants :

### Infrastructure
- **Discovery Service (Eureka)** : Annuaire dynamique des services (Port 8761).
- **Config Service** : Serveur de configuration centralisé (Port 8888).
- **Gateway Service** : Point d'entrée unique (Port 8080) avec routage `StripPrefix=2`.

### Services Métier
- **Auth Service** : Gestion des utilisateurs et IAM via Keycloak (Port 8081).
- **Patient Service** : Gestion des profils patients et rendez-vous (Port 8082).
- **Medical Record Service** : (À venir) Gestion des dossiers médicaux.

## 🚀 Démarrage Rapide

### Prérequis
- Docker & Docker Compose
- Java 17
- Maven

### Installation
1.  **Compiler le backend** :
    ```powershell
    cd Backend
    mvn clean install -DskipTests
    cd ..
    ```
2.  **Lancer l'infrastructure (Docker)** :
    ```powershell
    docker-compose up -d --build
    ```
3.  **Initialiser Keycloak** :
    ```powershell
    python docker-infra/init-keycloak.py
    ```

### Tests
Lancez le script de validation global :
```powershell
python test-backend.py
```

## 🔒 Sécurité & IAM

- **Identity Provider** : Keycloak (Accessible sur [http://localhost:8880](http://localhost:8880)).
- **Authentification** : Flux OAuth2 / OIDC avec jetons JWT.
- **Rôles** : `ADMIN`, `DOCTOR`, `PATIENT`, `SECRETARY`.

## 📖 Documentation API

L'ensemble des APIs est documenté via OpenAPI (Swagger).
Accès centralisé via la Gateway : [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)

---
*Projet réalisé dans le cadre de l'Advanced Agentic Coding par Google Deepmind.*
