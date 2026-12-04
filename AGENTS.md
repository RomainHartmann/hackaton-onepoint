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
- Git : pousser uniquement sur le dépôt d'équipe `RomainHartmann/hackaton-onepoint`, jamais directement sur `main` (branches partant de `main`). Commits propres et explicites.

## Docs (lire seulement si besoin)
- `docs/hackathon.md` : résumé du site (planning du jour J, règles, réglages stack locale, liens référentiels).
- `docs/checklists/{accessibilite,securite,green-it}.md` : règles courtes et vérifiables par axe (ID, sévérité par défaut, correction). Ce sont elles qu'on donne aux agents, une règle ou un petit lot à la fois.

## Dépôts du jour (clonés dans `targets/`)
github.com/RoxaneGall/ : audit-00-echauffement, audit-01-vitrine, audit-02-api-node, audit-04-spa-react, **audit-05-piscine** et **audit-finale** (les deux évalués, lus en premier par le jury).
audit-05 est volontairement assez propre : la précision compte plus que le volume.

## Structure / lancement
- Branche `merge-gaulame-leo` = fusion des workflows de Leo et de Guillaume (choix et comparaison : `COMPARAISON.md`).
- `agent/scan.py` : scanners déterministes et masquage des secrets (regex + valeurs vues dans le dépôt). `agent/prescan.py` : pré-scan de Guillaume (faits mesurés publiés directement, pistes regex injectées dans les prompts, `npm audit`). `agent/llm.py` : backend (`claude -p` avec `--json-schema`, ou Ollama).
- `agent/audit.py <repo>` : audit (un fichier × un axe par appel, preuves vérifiées, cohérence front/routes, consolidation par cause racine), écrit `reports/<repo>/{report.md,findings.json}`.
- `agent/improve.py <repos…> --max-rounds 5 [--commit]` : audit → critiques par axe (lecture seule) en boucle, chaque axe tant qu'il apporte du nouveau → règles génériques ajoutées à `harness/learned.md` → consolidation. Rapport final = audit − faux positifs + oublis vérifiés. Écrit aussi `reports/README.md`.
- Pré-scan : `prescan.profile()` donne stack, conventions et référentiels du dépôt, **uniquement les sources du sujet** (docs/hackathon.md). Sécurité sur Mythos 5.2 (`SECURITY_MODEL=claude-mythos-5-2`).
- Sévérités : un seul barème, section « Barème de sévérité » de chaque `docs/checklists/*.md`, lu par tous les agents.
- Test : `tools/make_fixture_assets.sh && python3 agent/audit.py test-fixtures/shop-piege --out /tmp/x` (dépôt piégé, secrets factices).
- Les `claude -p` imbriqués tournent avec `--setting-sources "" --strict-mcp-config` (sinon les hooks utilisateur polluent la sortie). `--bare` perd la connexion, ne pas l'utiliser.
- Les règles apprises doivent rester génériques : jamais de nom de fichier ou de détail propre à un dépôt.
