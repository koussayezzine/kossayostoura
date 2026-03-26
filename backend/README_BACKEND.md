# CampConnect Backend - Guide de démarrage rapide

## Prérequis

- Java JDK 17+
- Maven 3.8+
- MongoDB (ou votre BDD configurée)

## Installation et démarrage

```bash
# Naviguer vers le dossier backend
cd backend

# Compiler le projet
mvn clean compile

# Démarrer le serveur
mvn spring-boot:run

# Le serveur sera accessible sur http://localhost:8080
```

## Configuration

### Fichier application.properties

Éditer `src/main/resources/application.properties` :

```properties
# Server Configuration
server.port=8080
server.servlet.context-path=/

# MongoDB
spring.data.mongodb.uri=mongodb://localhost:27017/campconnect

# JWT Configuration
jwt.secret=your_secret_key_here_change_in_production
jwt.expiration=86400000

# Logging
logging.level.root=INFO
logging.level.com.campconnect=DEBUG
```

## Configuration CORS

CORS est automatiquement configuré dans `com.campconnect.config.WebConfig` :

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

Pour production, remplacer `http://localhost:4200` par votre domaine.

## Architecture

```
src/main/java/com/campconnect
├── CampConnectApplication.java     # Classe principale
├── config/                          # Configuration Spring
│   ├── SecurityConfig.java
│   ├── JwtUtils.java
│   └── WebConfig.java
├── controller/                      # Contrôleurs REST
│   └── AuthController.java
├── dto/                             # Data Transfer Objects
├── model/                           # Entités JPA
├── repository/                      # Interfaces Repository
└── service/                         # Logique métier
```

## Endpoints API

### Authentication

```
POST /api/auth/login
Header: Content-Type: application/json
Body:
{
    "username": "user",
    "password": "pass"
}
Response:
{
    "id": "...",
    "token": "eyJhbGci...",
    "roles": ["ROLE_USER"]
}
```

```
POST /api/auth/register
Header: Content-Type: application/json
Body:
{
    "username": "newuser",
    "email": "user@example.com",
    "password": "pass"
}
```

### CRUD générique

Tous les endpoints CRUD suivent ce pattern :

```
GET    /api/{resource}              - Récupérer tous
GET    /api/{resource}/{id}         - Récupérer par ID
POST   /api/{resource}              - Créer
PUT    /api/{resource}/{id}         - Mettre à jour
DELETE /api/{resource}/{id}         - Supprimer
```

### Resources disponibles

- `/api/campsites` - Gestion des campings
- `/api/trips` - Gestion des voyages
- `/api/gear` - Gestion des équipements
- `/api/community/posts` - Posts communauté
- `/api/seasons` - Gestion des saisons

## Authentification JWT

### Flux d'authentification

1. L'utilisateur envoie `username/password` à `/api/auth/login`
2. Le backend retourne un JWT token
3. Le client stocke le token en `localStorage`
4. Le client ajoute le header : `Authorization: Bearer <token>`
5. Le backend valide le token sur chaque requête

### TokenFilter

Le fichier `AuthTokenFilter.java` valide le JWT sur chaque requête :

```java
@Component
public class AuthTokenFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest request, ...) {
        // Extraire et valider le JWT
        // Définir l'authentification Spring
    }
}
```

## Structure des DTOs

Exemples d'objets requis :

### LoginRequest
```java
{
    "username": String,
    "password": String
}
```

### RegisterRequest
```java
{
    "username": String,
    "email": String,
    "password": String,
    "name": String
}
```

### AuthResponse
```java
{
    "id": String,
    "username": String,
    "email": String,
    "roles": List<String>,
    "token": String
}
```

## Services

Les services implémentent la logique métier :

- `UserDetailsService` - Authentification utilisateur
- `UserDetailsImpl` - Détails utilisateur

À étendre avec :
- `CampsiteService`
- `TripService`
- `GearService`
- `CommunityService`
- `SeasonService`

## Repository Pattern

Les interfaces Repository héritent de `MongoRepository` :

```java
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsername(String username);
}
```

## Tests

```bash
# Lancer les tests
mvn test

# Lancer un test spécifique
mvn test -Dtest=AuthControllerTest
```

## Build pour production

```bash
# Créer un JAR exécutable
mvn clean package

# Lancer le JAR
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

## Dépannage

**Erreur de connexion MongoDB**
```
Vérifier que MongoDB s'exécute : mongod
Vérifier l'URI dans application.properties
```

**Erreur CORS**
```
Vérifier que WebConfig configure les origins corrects
Vérifier que le frontend envoie les headers requis
```

**Erreur JWT**
```
Vérifier que jwt.secret est défini
Vérifier que le token n'est pas expiré
Vérifier le format du header Authorization
```

## Logs

```bash
# Voir les logs en temps réel
mvn spring-boot:run

# Augmenter le niveau de log
logging.level.com.campconnect=DEBUG
```

## Requêtes d'exemple avec curl

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user", "password":"pass"}'

# Récupérer tous les campings
curl -X GET http://localhost:8080/api/campsites \
  -H "Authorization: Bearer YOUR_TOKEN"

# Créer un camping
curl -X POST http://localhost:8080/api/campsites \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Camp", "location":"Local", ...}'
```

## Commandes Maven utiles

```bash
mvn clean install      # Nettoyer et installer
mvn spring-boot:run   # Démarrer le serveur
mvn test              # Lancer les tests
mvn package           # Créer le JAR
mvn dependency:tree   # Voir les dépendances
```

---

**Pour le guide complet d'intégration, voir `INTEGRATION_GUIDE.md` au niveau parent**
