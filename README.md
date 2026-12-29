# Création Édition & Broderie

Site de l'atelier (Fréjus) et petit CRM. Le site est généré en HTML statique dans `dist/`, seul dossier publié. L'admin est dans `admin/`, les fonctions serveur dans `netlify/functions/`, la base est un Postgres chez Neon.

## Démarrer

Node 22 est requis.

```bash
npm install
npm run build        # génère dist/ et contrôle liens, titres, images
npx netlify dev      # site et fonctions en local
```

Le build s'arrête en cas d'erreur (lien cassé, image sans texte alternatif, titre en double). Ne modifiez jamais `dist/` à la main.

## Écrire une page

Créez `src/pages/mon-dossier/index.html` : l'adresse sera `/mon-dossier/`. Le fichier commence par un en-tête JSON, puis le contenu, sans `<html>`, menu ni pied de page :

```html
<!--{
 "title": "Titre pour Google, 60 caractères environ",
 "description": "Résumé de 120 à 160 caractères.",
 "crumb": "Nom court",
 "updated": "2026-12-29"
}-->
<section class="section"><div class="wrap"><h1>Titre de la page</h1></div></section>
```

Autres champs, balises `<x-photo>`, `<x-gallery>`, `<x-articles>` et règles de contenu : [docs/PLAN-REFONTE.md](docs/PLAN-REFONTE.md). Exemple complet : `src/pages/index.html`.

## Écrire un article

Voir [docs/ECRIRE-UN-ARTICLE.md](docs/ECRIRE-UN-ARTICLE.md).

## Ajouter une photo

1. Choisissez un nom simple, par exemple `polo-brode-restaurant`.
2. Créez une version WebP par largeur (480, 900 et 1600 px, sans dépasser l'original) :
   `for w in 480 900 1600; do cwebp -q 80 -resize $w 0 photo.jpg -o public/img/polo-brode-restaurant-$w.webp; done`
3. Ajoutez l'entrée dans `src/data/photos.json` : `alt` (ce que l'on voit), `cat`, `client`, `technique`, `w` et `h` (dimensions de l'original), `sizes` (largeurs créées).
4. Utilisez `<x-photo slug="polo-brode-restaurant">`.

Une image de `/img/` reste jusqu'à 30 jours en cache : pour la remplacer, changez son nom.

## Variables d'environnement

À définir dans Netlify, et dans un fichier `.env` en local (jamais commité) :

| Nom | Usage |
|---|---|
| `DATABASE_URL` | Base Neon (`NEON_DATABASE_URL` et `NETLIFY_DATABASE_URL` sont aussi acceptées) |
| `JWT_SECRET` | Signature des sessions de l'admin, longue valeur aléatoire |
| `RESEND_API_KEY` | Envoi des emails du formulaire |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seulement en local, pour `npm run db:init` (12 caractères minimum) |

`npm run db:init` crée le premier compte administrateur et ne modifie rien s'il en existe déjà un. La structure réelle de la base est dans `db/sql/`, pas dans `db/schema.js`.

## Déploiement

Netlify lance `npm run build` et publie `dist/`. La configuration (en-têtes, redirections) est dans `netlify.toml` et `public/_redirects`.
