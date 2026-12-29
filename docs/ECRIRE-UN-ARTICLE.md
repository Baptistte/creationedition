# Écrire un article

Un bon article par mois vaut mieux que dix articles interchangeables. Google sanctionne la production en masse de pages sans valeur propre.

## Avant d'écrire

Écrivez seulement si les trois réponses sont oui :

1. Un client a-t-il vraiment posé cette question ?
2. Avons-nous quelque chose à montrer ou à raconter : une commande réelle, une photo, un essai de l'atelier ?
3. Le sujet est-il absent du blog ? Sinon, complétez l'article existant et changez sa date `updated`.

## Le fichier

Créez `src/articles/mon-sujet.html` (minuscules, sans accent, mots séparés par des tirets). L'adresse sera `/blog/articles/mon-sujet.html` et ne doit plus changer ensuite.

```html
<!--{
 "title": "Titre pour Google, 60 caractères environ",
 "h1": "Titre affiché en haut de l'article",
 "description": "Résumé de 120 à 160 caractères, différent pour chaque article.",
 "lead": "Deux phrases qui donnent déjà la réponse.",
 "category": "Broderie & textile",
 "published": "2026-12-29",
 "updated": "2026-12-29",
 "photo": "flocage-umami-sushi",
 "related": ["broderie-vetements-travail-entreprise"]
}-->
<p>Premier paragraphe.</p>
<h2>Première question précise</h2>
<p>Réponse compréhensible sans lire le reste.</p>
```

- `category` : `Broderie & textile`, `Graphisme & logo`, `Print`, `Web & référencement`, `Yachting` ou `Conseils`.
- `photo` : nom d'une photo de `src/data/photos.json`. À omettre si aucune ne correspond au sujet.
- `related` : noms de fichiers d'autres articles, sans `.html`. Sans ce champ, le site en choisit trois de la même catégorie.
- `lang` : `"en"` pour un article en anglais.

Le site ajoute seul le H1, le chapô, la date, le sommaire, les articles liés, l'appel au devis et les données structurées. Ne les écrivez pas dans le contenu.

## Le contenu

- Répondez à la question dès la première phrase. Un H2 par sujet, formulé simplement.
- N'écrivez que des faits vérifiés. Citez et liez la source de tout chiffre extérieur.
- Aucun prix, délai, nombre de clients ou d'années, note d'avis, machine ou label.
- Ne citez un client qu'avec une réalisation réelle et son accord.
- Français simple, vouvoiement, sans superlatif ni emoji. Ne répétez pas « Fréjus » ou « Var » pour le référencement.
- Liez les pages utiles au lecteur, avec des adresses complètes depuis la racine : `/contact/`, `/blog/articles/autre-sujet.html`.
- Si une IA aide à rédiger, une personne de l'atelier relit tout et ajoute ce qu'elle seule sait.

## Vérifier

Lancez `npm run build` : il signale les liens cassés, les titres en double et les descriptions trop longues. Relisez ensuite l'article sur téléphone.
