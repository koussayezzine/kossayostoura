# CampConnect Frontend - Guide de démarrage rapide

## Prérequis

- Node.js v18+
- npm v8+
- Angular CLI

## Installation

```bash
# Installer les dépendances
npm install

# Vérifier l'installation
ng version
```

## Démarrage du serveur

```bash
# Mode développement
ng serve

# Ou
npm start

# Ouvrir dans le navigateur : http://localhost:4200
```

## Configuration

L'API backend est configurée dans `src/environments/environment.ts` :

```typescript
export const environment = {
    production: false,
    apiUrl: 'http://localhost:8080/api'
};
```

Pour développement local, assurez-vous que :
1. Le backend Spring Boot s'exécute sur `http://localhost:8080`
2. Les fichiers `environment.ts` et `environment.prod.ts` pointent vers les bonnes URLs

## Structure du projet

```
src/app
├── core/
│   ├── guards/           # Route guards
│   ├── interceptors/     # HTTP interceptors (JWT)
│   ├── layouts/          # Layouts principaux
│   ├── models/           # Interfaces TypeScript
│   └── services/         # Services Angular
├── features/             # Modules métier
└── shared/               # Composants partagés
```

## Services disponibles

### AuthService
- `login(username, password)` - Connexion
- `signup(username, email, password, name)` - Inscription
- `logout()` - Déconnexion
- `getToken()` - Récupérer le JWT
- `getCurrentUser()` - Utilisateur courant
- `isAuthenticated()` - Vérifier l'authentification

### CampsiteService
- `getAllCampsites()` - Récupérer tous les campings
- `getCampsiteById(id)` - Campsite par ID
- `createCampsite(data)` - Créer
- `updateCampsite(id, data)` - Mettre à jour
- `deleteCampsite(id)` - Supprimer

### TripService  
- `getTrips()` - Tous les voyages
- `getTripById(id)` - Voyage par ID
- `createTrip(data)` - Créer
- `updateTrip(id, data)` - Mettre à jour
- `deleteTrip(id)` - Supprimer

### GearService
- `getGear(filters)` - Équipements avec filtres
- `getGearById(id)` - Équipement par ID
- `searchGear(query)` - Rechercher
- `createGear(data)` - Créer
- `updateGear(id, data)` - Mettre à jour
- `deleteGear(id)` - Supprimer

### CommunityService & SeasonService
Mêmes opérations CRUD.

## Exemples d'utilisation

### Récupérer les données

```typescript
import { Component, OnInit } from '@angular/core';
import { CampsiteService } from '@core/services/campsite.service';

@Component({
    selector: 'app-campsites',
    template: `
        <div *ngFor="let campsite of campsites">
            {{ campsite.name }} - {{ campsite.price | currency }}
        </div>
    `
})
export class CampsitesComponent implements OnInit {
    campsites: any[] = [];

    constructor(private campsiteService: CampsiteService) {}

    ngOnInit() {
        this.campsiteService.getAllCampsites().subscribe(
            data => this.campsites = data,
            error => console.error('Erreur:', error)
        );
    }
}
```

### Créer une ressource

```typescript
createCampsite() {
    const newCampsite = {
        name: 'Mountain Paradise',
        location: 'Colorado',
        description: 'Un superbe camping',
        price: 45,
        capacity: 10,
        amenities: ['WiFi'],
        images: [],
        available: true
    };

    this.campsiteService.createCampsite(newCampsite).subscribe({
        next: created => console.log('Créé:', created),
        error: error => console.error('Erreur:', error)
    });
}
```

## Gestion des erreurs

L'interceptor JWT gère automatiquement :
- L'ajout du token à chaque requête
- La redirection vers login si 401
- La propagation des erreurs

```typescript
loadData() {
    this.service.getData().subscribe({
        next: data => {
            // Succès
        },
        error: error => {
            console.error('Status:', error.status);
            console.error('Message:', error.message);
            // Afficher un message à l'utilisateur
        }
    });
}
```

## Compilation production

```bash
# Build optimisé
ng build --configuration production

# Les fichiers seront dans dist/
```

## Commandes utiles

```bash
npm start              # Démarrer le serveur
npm test               # Tests unitaires
npm run lint           # Linter
ng generate component  # Générer un composant
ng generate service    # Générer un service
```

## Connexion au backend

1. Vérifier que le backend s'exécute sur `http://localhost:8080`
2. Vérifier les logs du navigateur (F12) pour les erreurs réseau
3. Vérifier l'onglet Network pour voir les requêtes HTTP

## Troubleshooting

**Erreur CORS** → Vérifier que le backend configure CORS

**Erreur 401** → Vérifier le login et le token en localStorage

**Port 4200 déjà utilisé** → `ng serve --port 4201`

**Module introuvable** → `npm install` et `ng serve --poll=2000`

---

**Pour le guide complet d'intégration, voir `INTEGRATION_GUIDE.md`**
