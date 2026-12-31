# Confirmation de présence DDULA

Formulaire React en arabe, adapté aux téléphones. Les confirmations sont envoyées à l’application Web Google Apps Script qui écrit dans la feuille privée. L’identifiant d’envoi permet de réessayer après une interruption sans réinsérer la même demande.

## Render Static Site

- Branche `main`
- Répertoire racine vide
- Build Command `npm ci --include=dev && npm run build`
- Publish Directory `dist`

La compilation produit les fichiers HTML, CSS et JavaScript. Seul le dossier `dist` est publié. Pour mettre à jour le site, déployer le dernier commit de la branche.

## Enregistrement

Le champ « المؤسسة » propose 156 choix dans `src/organizations.json`. Les onze premières rubriques suivent les tableaux détaillés de la liste V2. Les cinq groupes parlementaires présents dans les deux chambres portent le nom de leur chambre et les deux facultés répétées ne figurent qu’une fois. Les deux derniers choix, « جمعيات المجتمع المدني » et « الباحثون والخبراء », sont des intitulés autonomes sans sous-liste. La recherche ignore les voyelles brèves, les variantes de l’alif et la casse des sigles. Seul un intitulé de la liste est envoyé par le formulaire.

La personne indique son institution (`office`) et coche la case obligatoire de confirmation (`confirmed`) avant l’envoi. Pour conserver la compatibilité avec le script Google existant, les colonnes nom, prénom et fonction reçoivent la mention « غير مطلوب » (non requis).

La fonction `send` de `src/send.js` appelle l’URL publique Google en POST. Le traitement de la feuille reste dans Apps Script. Il attend les champs `family`, `given`, `office`, `position`, `confirmed` et `id`, puis renvoie un JSON contenant `ok` et le même `id` après enregistrement. L’adresse de la feuille et les identifiants privés restent en dehors du dépôt.

Pour les deux derniers choix, `src/category-keywords.json` regroupe les mots de recherche par ligne du document. Les mots saisis doivent correspondre à une même ligne. Seul le titre de la catégorie est proposé et transmis pour ces entrées. Les mots-clés sont publics dans le site statique. Ne pas y inclure de données personnelles.

## Programme du jour

Le QR de présence ouvre toujours `/`. L’accueil propose d’abord la confirmation de présence (`/presence/`), puis le programme (`/programme/`). Le QR dédié au programme reste utilisable directement.
Les deux liens publics S3 sont définis dans `build.mjs`. Pour les remplacer sans modifier le code, ouvrez **Environment** dans Render et définissez la variable de la version concernée.

- `PROGRAMME_AR_URL` pour le PDF arabe
- `PROGRAMME_TIF_URL` pour le PDF en tifinagh

Utilisez les adresses HTTPS permanentes des fichiers, accessibles sans compte. Ces adresses seront visibles dans la page publique. N’utilisez aucune clé AWS ni URL présignée temporaire. Enregistrez et relancez la compilation du site. Une variable vide désactive le bouton correspondant avec la mention « قريبًا ». Supprimer la variable rétablit le lien S3 par défaut.

Pour actualiser le programme, remplacez les fichiers aux mêmes adresses ou modifiez les variables et relancez la compilation. L’adresse du QR reste la même.
