# NumeriLab · React et Express

Node.js 22.12 ou ultérieur est nécessaire.

## Installation

Depuis ce dossier, installez les dépendances.

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

## Développement

Dans un premier terminal, depuis ce dossier, lancez l’API et les médias.

```sh
npm --prefix backend run dev
```

Dans un second terminal, depuis le même dossier, lancez React.

```sh
npm --prefix frontend run dev
```

Ouvrez http://localhost:5173. Vite actualise les modifications du front. Le serveur Express utilise le port 8138. Arrêtez l’ancien serveur Python avec Ctrl+C s’il occupe ce port.

## Version compilée

```sh
npm --prefix frontend run build
npm --prefix backend start
```

Ouvrez http://127.0.0.1:8138. Arrêtez tout autre serveur utilisant ce port avant de lancer cette commande.

## Fichiers à modifier

- `frontend/src/pages/` contient une page React par rubrique.
- `frontend/src/components/` contient la navigation, la FAQ et le catalogue.
- `frontend/src/App.jsx` définit les routes et la structure des pages.
- `frontend/src/style.css` contient les styles.
- `frontend/src/data/equipe.json` contient les profils.
- `backend/data/formations.json` est le catalogue unique utilisé par l’API et le catalogue de secours intégré au front. Après modification, reconstruisez le front pour actualiser sa version de secours.
- `backend/src/routes/` et `backend/src/controllers/` contiennent l’API Express.
- `backend/uploads/` contient toutes les images et la plaquette. Les fichiers sont accessibles par `/uploads/nom-du-fichier`. Ajoutez les images de formations dans `backend/uploads/formations/`.

La compilation écrit dans `frontend/dist/` (nettoyé automatiquement à chaque build) et ne touche pas aux médias stockés dans `backend/uploads/`.

Les anciennes adresses en `.html` restent accessibles. Les anciennes adresses `/media/` sont également prises en charge par Express.

## Publications & Revues (Sanity Studio)

Les articles et revues du site sont gérés via **Sanity Studio** (projet `arpf5rat`, dataset `production`).

### Accès pour les membres de l’équipe

1. **Invitation (administrateur) :** depuis [sanity.io/manage](https://www.sanity.io/manage) → projet **NumeriLab** → **Members** → **Invite members**, saisissez l’adresse email du collaborateur avec le rôle **`Editor`** (pour rédiger et publier sans modifier les paramètres techniques) ou **`Administrator`**.
2. **Première connexion :** chaque membre reçoit un email d’invitation de Sanity, clique sur le lien et crée son accès gratuit (avec Google ou GitHub en un clic).
3. **Rédiger et publier un article :** à tout moment, depuis un ordinateur ou un téléphone, ouvrez l’interface du Studio :
   - **Studio en ligne :** https://numerilab.sanity.studio
4. Cliquez sur **Articles & Revues** → icône crayon (Créer) → rédigez l’article → ajoutez une photo de couverture (et éventuellement un fichier PDF pour une revue/étude) → cliquez sur **« Publish »**.
5. En moins d’une minute, l’article apparaît automatiquement sur https://numeri-lab.com/publications ainsi que dans `https://numeri-lab.com/sitemap.xml` pour Google.

*Astuce :* pour faire relire un article avant mise en ligne, enregistrez-le sans cliquer sur **« Publish »** ; il reste en brouillon (*Draft*), visible uniquement par l’équipe dans Sanity Studio.

### Commandes Sanity (maintenance technique)

```sh
# Connexion CLI (première fois uniquement)
npm run studio:login

# Lancer Sanity Studio en local
npm run studio:dev

# Redéployer Sanity Studio après modification du schéma (studio/schemaTypes/)
npm run studio:deploy

# Migrer les articles locaux initiaux vers Sanity (avec un token Editor)
SANITY_WRITE_TOKEN="votre-token" npm run sanity:migrate
```
