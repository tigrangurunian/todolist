# Todo List App (Express + SQLite + Vanilla JS)

Une application full-stack légère pour gérer une todo list.

- Backend: Node.js + Express + SQLite (better-sqlite3)
- Frontend: HTML/CSS/JS vanilla
- Déploiement: simple et rapide (Render ou Railway)

## Fonctionnalités
- Ajouter, cocher/décocher, supprimer des tâches
- API REST: `/api/todos` (GET, POST), `/api/todos/:id` (PATCH, DELETE)
- Fichiers statiques servis par Express pour un déploiement en un seul service

## Démarrage en local

Prérequis: Node.js 18+

```bash
# Installer les dépendances
npm install

# Lancer en dev avec reload
npm run dev
# ou lancer en prod
npm start
```

L’application sera disponible sur:
- http://localhost:3000
- API: http://localhost:3000/api/todos

La base SQLite est stockée dans `data/todos.sqlite`.

## Structure du projet

```
.
├── app.js           # Frontend JS (fetch API)
├── index.html       # UI
├── styles.css       # Styles
├── server.js        # Serveur Express + API + SQLite
├── package.json     # Dépendances et scripts
├── .gitignore       # Ignore node_modules et DB
└── data/            # Fichiers SQLite (auto-créés)
```

## Déploiement sur Render (gratuit)

1. Pousser ce dossier vers un repo Git (GitHub/GitLab)
2. Créer un service Web sur Render
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment: Node 18+
3. Render détecte un serveur web écoutant sur `PORT` et l’expose publiquement

Notes:
- Pas de variables d’environnement nécessaires par défaut
- Le dossier `data/` est éphémère sur certains hébergeurs gratuits (utilisation non persistante). Pour persistance, configurer un disque persistant (Render: “Add Disk”).

## Déploiement sur Railway

1. Importer le repo sur Railway
2. Définir les commandes:
   - Nixpacks détectera automatiquement Node.js
   - Start: `npm start`
3. Déployer.

## API

- GET `/api/todos` → `[ { id, text, completed, created_at }, ... ]`
- POST `/api/todos` body: `{ text: string }` → crée et retourne la todo
- PATCH `/api/todos/:id` body: `{ text?: string, completed?: boolean }` → met à jour et retourne la todo
- DELETE `/api/todos/:id` → 204 No Content

## Personnalisation
- Styles: modifier `styles.css`
- Comportement UI: `app.js`
- Schéma DB / endpoints: `server.js`

## Licence
MIT
