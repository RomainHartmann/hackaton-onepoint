# Trieur d'audit

Interface 3D (Three.js) qui liste les dépôts git du poste dans un trieur et lance l'agent `../audit.sh` sur celui choisi.

```bash
cd agent_augustin/trieur
npm install
npm start            # http://127.0.0.1:4173
```

- Dossiers parcourus : `~/code` et `~/TEK` par défaut, à changer avec `PROJECT_ROOTS="~/code:~/autre"`.
- Molette, flèches, swipe ou clic sur un onglet : changer de projet. « Lancer l'audit » : un audit à la fois, le rapport s'ouvre à la fin (`../rapports/<projet>.md`).
- Le serveur n'écoute que sur 127.0.0.1 : il expose des chemins locaux et lance des commandes.
