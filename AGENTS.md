# Hackathon Epitech × onepoint — Agent d'audit de dépôt

## Mission
Construire un agent (ou workflow agentique) qui, une fois lancé, audite **seul** un dépôt de code et génère un rapport.
Ce sont les agents qui lisent les fichiers du dépôt cible, pas nous à la main. L'orchestrateur (Claude) construit et lance l'agent, il ne fait pas l'audit lui-même.

Sujet : https://salmon-bush-09b4a7103.8.azurestaticapps.net/sujet.html

## Livrables (jugés au dernier commit avant 17h00, le 4 décembre)
1. Le code de l'agent, dans ce dépôt GitHub.
2. Les rapports produits par l'agent sur les dépôts cibles (fournis le jour J), commités ici.

Pas de démo. Les critères d'évaluation sont inconnus jusqu'au briefing du jour J : on les ajoutera ici.

## Les 3 axes
- **Accessibilité** : alt manquants, labels, hiérarchie de titres, contrastes, navigation clavier.
- **Sécurité** : secrets commités, dépendances vulnérables, entrées non validées, injections, configs permissives.
- **Green IT** : assets lourds, dépendances obèses, requêtes répétées, traitements coûteux, polices/scripts tiers inutiles.

## Format d'un constat dans le rapport
Axe · sévérité (`critique` / `majeure` / `mineure`) · `fichier:ligne` · description · piste de correction.

## Règles
- **Secrets** : ne jamais recopier un secret en entier dans le rapport (garder 4 caractères + `***`), sinon le push protection GitHub peut bloquer le push final.
- Dépôts cibles clonés dans `targets/` (ignoré par git). Les rapports vont dans `reports/`.
- LLM interchangeable par une variable d'env : `claude -p` par défaut, Ollama (`qwen3.5:4b`, `http://127.0.0.1:11434/v1`) en secours si plus de tokens.
- Petit modèle = petites tâches : un fichier × un axe par appel, c'est le code qui enchaîne les étapes.
- Python 3.15, stdlib seulement de préférence (`subprocess`, `urllib`). Pas de `uv` installé.
- Commencer petit, tester tôt : un agent qui tourne à 11h vaut mieux qu'un agent parfait à 16h.
- Git : pousser uniquement sur le dépôt d'équipe (`origin`), jamais directement sur `main` (branches partant de `main`). Commits propres et explicites.

## Docs (lire seulement si besoin)
- `docs/hackathon.md` : résumé du site (planning du jour J, règles, réglages stack locale, liens référentiels).
- `agent/rules/{accessibilite,securite,green-it}.md` : règles courtes et vérifiables par axe (ID, sévérité par défaut, correction) et barème de sévérité. Ce sont elles qu'on donne aux agents. `agent/rules/learned.md` : règles apprises.

## Dépôts du jour (clonés dans `targets/`)
github.com/RoxaneGall/ : audit-00-echauffement, audit-01-vitrine, audit-02-api-node, audit-04-spa-react, **audit-05-piscine** et **audit-finale** (les deux évalués, lus en premier par le jury).
audit-05 est volontairement assez propre : la précision compte plus que le volume.

## Structure / lancement
- `agent/` : l'agent. `scan.py` (scanners déterministes, masquage des secrets), `prescan.py` (profil du dépôt et référentiels du sujet, faits mesurés, pistes regex, `npm audit`), `llm.py` (`claude -p` avec `--json-schema`, ou Ollama ; traces dans `reports/<dépôt>/raw/`), `audit.py` (un fichier × un axe, preuves vérifiées, cohérence front/routes, consolidation, rapport), `improve.py` (point d'entrée). `agent/rules/` : checklists, barème, règles apprises.
- `python3 agent/improve.py targets/<dépôt…> --max-rounds 5 [--commit]` : audit → relecteurs par axe (lecture seule) en boucle, chaque axe tant qu'il apporte du nouveau → règles génériques dans `agent/rules/learned.md` → consolidation. Écrit `reports/<dépôt>/` et `reports/README.md`.
- Pré-scan : `prescan.profile()` donne stack, conventions et référentiels du dépôt, **uniquement les sources du sujet** (docs/hackathon.md). Sécurité sur Mythos 5.2 (`SECURITY_MODEL=claude-mythos-5-2`).
- Sévérités : un seul barème, section « Barème de sévérité » de chaque `agent/rules/*.md`, lu par tous les agents.
- Prompts : `agent/prompts/{auditeur,relecteur,coherence,consolidation}.md`, rendus par `llm.prompt()` (placeholders `{{nom}}`, rendu strict). Changer un prompt = éditer le .md puis `python3 tests/test_agent.py --write-golden` et relire le diff de `tests/fixtures/prompts-golden.json`.
- `/audit targets/<dépôt>` (`.claude/commands/audit.md`) : le même workflow orchestré 100 % par des sous-agents Claude Code ; les étapes déterministes passent par `agent/tools.py` ; les appels au modèle par les sous-agents `.claude/agents/audit-*.md` (outils minimaux, modèle fixé, sans CLAUDE.md) ; sortie dans `runs/` (ignoré). Les rapports officiels restent ceux d'`improve.py`.
- Extras, un dossier chacun : `dashboard/` (dashboard 3D qui lance l'agent), `docs/` (sujet, page explicative), `tests/` (`python3 tests/test_agent.py`, dépôt piégé `tests/fixtures/shop-piege`).
- Les `claude -p` imbriqués tournent avec `--setting-sources "" --strict-mcp-config` (sinon les hooks utilisateur polluent la sortie). `--bare` perd la connexion, ne pas l'utiliser.
- Les règles apprises doivent rester génériques : jamais de nom de fichier ou de détail propre à un dépôt.
