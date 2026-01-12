# Documentation : Config Service

## Rôle
Serveur de configuration centralisé permettant de partager les propriétés entre les microservices.

## Configuration (application.yml)
- **Port** : 8888
- **Mode** : Natif (charge les fichiers depuis `classpath:/config`)
- **Enregistrement Eureka** : Client actif.

## Points d'accès clés
- **Configurations** : `/{app}/{profile}` (ex: `/auth-service/default`)

## Docker
- **Image** : `config-service`
- **Dépendance** : `discovery-service`
