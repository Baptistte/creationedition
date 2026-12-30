# Plan de refonte, décembre 2026

## Constats
- 47 variantes de navigation et plus de 60 pieds de page copiés à la main dans 112 pages.
- Tout le dépôt était publié (`publish = "."`), y compris les guides et le code serveur.
- Les vraies réalisations étaient cachées sous des légendes génériques ou fausses.
- Chiffres contradictoires : 15, 10 ou 6 ans ; 85, 200 ou 300 clients ; « projets primés » sans source.
- Pages de service très courtes (176 mots pour la broderie), alors que c'est le contenu le plus rentable.

## Ce que disent les sources (consultées le 29/12/2026)
- Google n'exige aucun balisage spécial pour ses réponses IA et n'utilise pas llms.txt.
- Les résultats enrichis FAQ n'existent plus depuis mai 2026 : la FAQ sert le lecteur, sans balisage FAQPage.
- L'Indexing API est réservée aux offres d'emploi et aux directs vidéo.
- Une page par service : 1er facteur en organique local, 2e pour la visibilité IA (enquête Whitespark 2026, 47 experts).
- Titre et meilleur paragraphe proches de la question : +14 % et +15 % par écart-type sur les citations IA (arXiv 2610.15033, corrélation).
- La production d'articles en masse sans valeur propre relève des règles antispam de Google.

## Architecture
`src/pages` et `src/articles` (contenu) + `src/layout.js` (gabarit unique) + `public/` (CSS, JS, photos, polices) -> `npm run build` -> `dist/`, seul dossier publié.
Toutes les URL existantes sont conservées.

## Direction visuelle
Direction « accueil », validée par Baptiste le 30/12/2026 : son site d'origine, remis au propre.
- Fond uni blanc cassé `#faf8f3`, blocs couleur lin `#f2ede3` ; ni blanc pur, ni gris, ni rose, ni grain (demandes de Baptiste), magenta du logo `#d9006c`. Titres h1 et h2 en Poppins 700, reste en Inter. Angles de 14 px (blocs) et 8 px (boutons).
- Petits liens en `#c4005f`, plus lisibles sur les blocs que le magenta du logo.
- Accueil : titre centré, un seul bouton, trois photos en bas du premier écran avec la veste de la capitainerie au milieu.
- `public/formes.js` (accueil seulement) : crayon, curseur, bobine, tambour et bouton en 3D à grain d'impression, que l'on attrape à la souris. WebGL sans dépendance, chargé après la page, absent si l'appareil n'a pas de carte graphique.
- Défilement (`public/site.js`) : `.vue` fait glisser la photo de 36 px dans son cadre, `.arrive` fait monter les blocs. Rien ne bouge si le visiteur a réduit les animations.
- Guide Port Fréjus et Info Services : lecteurs Calaméo intégrés (`frame-src` dans `netlify.toml`).
- Bas de page : `.fin`, bloc devis magenta et bloc atelier, sur toutes les pages sauf contact.
- Téléphone : menu plein écran, filtres sur une ligne à faire glisser, articles en liste compacte par lots de 12, barre du bas masquée quand un bouton de devis est déjà visible, zones à toucher d’environ 40 px.
- Interdits : fond sombre, dégradés, halos, icônes décoratives, police condensée, grille bento.

## Style des textes
- Un titre dit ce que contient la section, en capitales normales (pas de Majuscule À Chaque Mot).
- Pas de slogan, de superlatif, de point d'exclamation ni de tiret long.
- Pas de statistique sans source.

## Format des fichiers
Chaque page commence par un en-tête JSON en commentaire. Champs des pages :
`title` (60 caractères environ), `description` (120 à 160), `crumb` (nom court), `updated`, `service` (nom du service, pages de service), `ctaTitle`, `ctaText`, `cta: false`, `noindex`, `lang`.
Champs des articles : `title`, `h1`, `description`, `lead`, `category`, `published`, `updated`, `photo`, `lang`, `related` (slugs).
Le gabarit ajoute : navigation, fil d'Ariane, données structurées, appel final, pied de page. Pour un article, aussi H1, chapô, date, photo, sommaire et articles liés.

Balises maison :
- `<x-photo slug="..." [class] [eager] [sizes] [caption] [alt] [plain]>`
- `<x-gallery slugs="a,b" | cats="broderie,flocage" [class="gallery--lead"] [id]>`
- `<x-articles slugs="a,b,c">` ou `<x-articles id="...">` pour tous

Photos et légendes : `src/data/photos.json`. Composants CSS : `public/site.css`. Page de référence : `src/pages/index.html`.

## Règles de contenu
1. Aucune invention : pas de chiffre, prix, délai, machine, client, avis, prix ou label qui ne soit pas déjà dans l'ancien site. En cas de contradiction entre pages, retirer.
2. À ne plus écrire : nombre d'années, de clients, de projets ou de broderies, « primés », « 100 % satisfaction », notes d'avis, « livraison 48 h », prix.
3. Faits sûrs : adresse, téléphone, email, lundi-vendredi 9 h-17 h, atelier sur rendez-vous, devis gratuit, maquette validée avant production, possible dès une pièce, Émilie fondatrice et graphiste, service bilingue pour le yachting.
4. La première phrase répond à la question de la page. Chaque H2 couvre un sujet précis, et son premier paragraphe se comprend seul.
5. Français simple et concret, vouvoiement, accents exacts, sans superlatif creux (« excellence », « sublimer », « d'exception »). « Fréjus », « Saint-Raphaël », « Var » cités naturellement, sans répétition forcée.
6. Liens internes absolus depuis la racine, avec `/` final pour les pages et `.html` pour les articles.

## Lots
| Lot | Contenu | Vérification |
|---|---|---|
| 0 | Nettoyage, générateur, design, accueil | fait |
| 1 | Broderie & textile : 4 pages | `npm run build`, captures 1440 et 390 px |
| 2 | Graphisme & print : 4 pages, yachting | idem |
| 3 | Réalisations, à propos, contact, blog, pages légales | idem, envoi du formulaire inchangé |
| 4 | Migration des 91 articles sans perte de texte | comparaison automatique avant/après |
| 5 | Fonctions serveur, en-têtes, redirections, admin, README | tests locaux |
| 6 | Relecture croisée, SEO technique, accessibilité, performance | build sans erreur |
