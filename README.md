# Confirmation de présence DDULA

Formulaire React en arabe, adapté aux téléphones. Les confirmations sont envoyées à l’application Web Google Apps Script qui écrit dans la feuille privée. L’identifiant d’envoi permet de réessayer après une interruption sans réinsérer la même demande.

## Render Static Site

- Branche `main`
- Répertoire racine vide
- Build Command `npm ci --include=dev && npm run build`
- Publish Directory `dist`

La compilation produit les fichiers HTML, CSS et JavaScript. Seul le dossier `dist` est publié. Pour mettre à jour le site, déployer le dernier commit de la branche.

## Enregistrement

La fonction `send` de `src/send.js` appelle l’URL publique Google en POST. Le traitement de la feuille reste dans Apps Script. Il attend les champs `family`, `given`, `office`, `position`, `confirmed` et `id`, puis renvoie un JSON contenant `ok` et le même `id` après enregistrement. L’adresse de la feuille et les identifiants privés restent en dehors du dépôt.
