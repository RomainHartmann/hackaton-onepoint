# Rapports d'audit — workflow de Guillaume

Produits par le workflow `audit.sh` : pré-scan déterministe, puis 3 agents Claude Code (`claude -p`, sonnet) en parallèle, un par axe, puis validation des emplacements `fichier:ligne`.
Chaque dossier contient `RAPPORT.md` (lisible), `rapport.json` (structuré) et `raw/` (pré-scan, prompt exact et sortie JSON de chaque agent).

| Dépôt | Note | ♿ Accessibilité | 🔒 Sécurité | 🌱 Green IT |
|---|---|---|---|---|
| [api-node](api-node/RAPPORT.md) | **D** (49) | 78 (0🔴) | 2 (7🔴) | 66 (1🔴) |
| [audit-00-echauffement](audit-00-echauffement/RAPPORT.md) | **C** (62) | 52 (1🔴) | 78 (1🔴) | 55 (2🔴) |
| [finale](finale/RAPPORT.md) | **E** (17) | 42 (1🔴) | 3 (5🔴) | 5 (3🔴) |
| [piscine](piscine/RAPPORT.md) | **A** (93) | 92 (0🔴) | 94 (0🔴) | 92 (0🔴) |
| [spa-react](spa-react/RAPPORT.md) | **E** (12) | 15 (3🔴) | 20 (4🔴) | 0 (3🔴) |
| [vitrine](vitrine/RAPPORT.md) | **E** (3) | 10 (2🔴) | 0 (4🔴) | 0 (2🔴) |
