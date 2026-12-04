# Dashboard

Interface 3D (Three.js) : un trieur à onglets qui liste les dépôts git du poste et lance l'agent du dépôt (`agent/audit.py`) sur celui choisi, puis affiche son rapport.

```bash
cd dashboard
npm install
npm start            # http://127.0.0.1:4173
```

- Dépôts du hackathon : clonés dans `targets/` (ignoré par git), affichés en premier avec le rapport de l'équipe (`reports/<dépôt>/report.md`) tant qu'aucun audit n'a été relancé depuis le trieur.
- Dossiers parcourus : `~/code` et `~/TEK` par défaut, à changer avec `PROJECT_ROOTS="~/code:~/autre"`.
- Molette, flèches, swipe ou clic sur un onglet : changer de projet. « Lancer l'audit » : un audit à la fois, le rapport s'ouvre à la fin.
- Les rapports des projets du poste vont dans `dashboard/rapports/<projet>/`, ignoré par git : `reports/` ne contient que les dépôts cibles du hackathon.
- Le serveur n'écoute que sur 127.0.0.1 : il expose des chemins locaux et lance des commandes.
- Pendant l'audit : la page passe en mode nuit avec effets `postprocessing` (bloom, aberration chromatique, grain, vignette, ondes de choc), vortex de particules aux couleurs des onglets, gros croiseurs 3D qui passent de côté puis sautent en hyperespace ; à la fin un trou noir se forme, absorbe le trieur, s'effondre en flash et renvoie le résultat ; progression lue dans le journal de `agent/audit.py`. À la fin : note, scores par axe et priorités (lus dans `report.md` et `findings.json`), puis rapport complet.
- Démo sans consommer de quota : http://127.0.0.1:4173/?demo rejoue un audit factice et affiche le rapport d'équipe sur `audit-00-echauffement`.
- Sons synthétisés (Web Audio, aucun fichier, réverbération générée) : nappe grave qui suit la progression, cloches pentatoniques par fichier, battement sub, aspiration du trou noir, impact et pluie de cloches au résultat, accord selon la note. Bouton « Son » dans l'en-tête, choix mémorisé.
- Écran de résultats : tous les constats, du plus grave au plus léger, chacun avec son emplacement et sa piste de correction. Le dashboard n'agit jamais sur le dépôt audité.
- Accessibilité visée WCAG AAA : textes ≥ 7:1 (4.5:1 en grand), focus 3 px, cibles 44 px, bouton « Animations » pour couper le mouvement.
- Bâtiment Onepoint (29 rue des Sablons) en 3D low poly, pas encore affiché dans la scène : `public/onepoint/onepoint.glb` (16,5 k triangles, à charger avec `GLTFLoader` depuis `/onepoint/onepoint.glb`) ou `public/onepoint/createOnepointBuilding.js` (version procédurale, n'importe que `three` : `createOnepointBuilding({ withBlock, withNeighbors, withBanner })` → `.object`, `.setTimeOfDay(0..1)`, `.dispose()`, unités en mètres, rue vers +Z). Le verre a besoin d'un `scene.environment` pour refléter le ciel.
