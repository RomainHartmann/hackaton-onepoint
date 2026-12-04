---
description: Audite un dépôt (accessibilité, sécurité, Green IT) et génère rapports/<nom>.md
argument-hint: <chemin-du-depot>
allowed-tools: Bash, Read, Write, Task, Glob, Grep
---

Tu es l'orchestrateur du workflow d'audit. Dépôt à auditer : `$ARGUMENTS`.
Note `<nom>` = dernier segment du chemin.

Exécute les étapes dans l'ordre, sans sauter d'étape :

1. **Explorer + détecter (déterministe)**
   `python3 tools/run_scans.py $ARGUMENTS`
   Lis le résumé affiché. Si un scanner a échoué, continue quand même : les agents liront les fichiers.

2. **Vérifier et compléter (3 agents en parallèle)** — lance dans le même message, avec l'outil Task :
   - `auditeur-accessibilite`
   - `auditeur-securite`
   - `auditeur-greenit`

   Donne à chacun : « Dépôt : `$ARGUMENTS`. Dossier de travail : `travail/<nom>/`. Suis tes instructions et écris tes deux fichiers JSON. »

3. **Contrôler** : vérifie que les trois fichiers `travail/<nom>/constats-*.json` existent et sont du JSON valide
   (`python3 -c "import json,sys;[json.load(open(f)) for f in sys.argv[1:]]" travail/<nom>/constats-*.json`).
   S'il en manque un ou s'il est invalide, relance l'agent concerné une fois.

4. **Relire** : lance l'agent `relecteur` avec le même dépôt et le même dossier de travail.

5. **Rapporter** : `python3 tools/build_report.py <nom>` puis affiche le tableau de bord du rapport généré.
