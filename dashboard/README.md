# Dashboard

Interface 3D (Three.js) : un trieur à onglets qui liste les dépôts git du poste et lance l'agent du dépôt (`agent/audit.py`) sur celui choisi, puis affiche son rapport.

```bash
cd dashboard
npm install
npm start            # http://127.0.0.1:4173
```

- Dossiers parcourus : `~/code` et `~/TEK` par défaut, à changer avec `PROJECT_ROOTS="~/code:~/autre"`.
- Molette, flèches, swipe ou clic sur un onglet : changer de projet. « Lancer l'audit » : un audit à la fois, le rapport s'ouvre à la fin.
- Les rapports des projets du poste vont dans `dashboard/rapports/<projet>/`, ignoré par git : `reports/` ne contient que les dépôts cibles du hackathon.
- Le serveur n'écoute que sur 127.0.0.1 : il expose des chemins locaux et lance des commandes.
