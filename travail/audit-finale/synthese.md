Covoit'Campus (Express, EJS, SQLite) est l'application de covoiturage du campus de Beaulieu. En l'état, elle n'est pas déployable : exécution de code et injection SQL sans compte, base de données téléchargeable, secrets commités, réservation inopérante pour tous et 6,65 Mo d'images sur l'accueil.

**Actions les plus urgentes**
1. Supprimer `eval(req.query.filtre)` au profit d'une liste blanche de filtres et paramétrer la requête de recherche par ville.
2. Ne servir que `public/`, sortir `covoit.db` de la racine web, révoquer la clé de géocodage et le secret de session, puis purger `.env` de l'historique.
3. Échapper les commentaires (`<%= c.texte %>`) et passer le cookie de session en `httpOnly`, `secure` et `sameSite`.

**Quick wins (moins d'une heure chacun)**
- Accessibilité : ajouter `lang="fr"`, `alt=""` sur les avatars et `title` sur l'iframe, et retirer `outline: 0`.
- Green IT : supprimer Leaflet et la carte masquée, l'appel de géocodage inutilisé et le polling de 2 s.
