# audit-agents

Workflow agentique qui audite un dépôt de code sur trois axes (**accessibilité**, **sécurité**, **Green IT**) et génère un rapport classé par sévérité, avec fichier, ligne, preuve et piste de correction.

Hackathon Epitech × onepoint, 4 décembre 2026.

## Rapports livrés

| Dépôt | Rapport |
|---|---|
| `audit-finale` (plateforme de covoiturage) | [rapports/audit-finale.md](rapports/audit-finale.md) |
| `audit-05-piscine` (piscine municipale) | [rapports/audit-05-piscine.md](rapports/audit-05-piscine.md) |

## Architecture

```
                 ┌──────────────────────────────┐
  dépôt ───────► │ 1. Explorer + détecter       │  tools/run_scans.py (Python, sans IA)
                 │  inventaire + 3 scanners     │  → travail/<depot>/candidats-<axe>.json
                 └──────────────┬───────────────┘
           ┌────────────────────┼────────────────────┐
           ▼                    ▼                    ▼
  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
  │ 2. Agent        │  │ 2. Agent        │  │ 2. Agent        │   en parallèle
  │ accessibilité   │  │ sécurité        │  │ Green IT        │   (.claude/agents/)
  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘
           └────────────────────┼────────────────────┘
                                ▼   constats-<axe>.json + ecartes-<axe>.json
                       ┌─────────────────┐
                       │ 3. Agent        │  vérifie chaque preuve, dédoublonne,
                       │ relecteur       │  harmonise les sévérités, écrit la synthèse
                       └────────┬────────┘
                                ▼
                       ┌─────────────────┐
                       │ 4. Rapport      │  tools/build_report.py → rapports/<depot>.md
                       └─────────────────┘
```

**Principe : le déterministe pour le rappel, l'IA pour la précision.**

1. **Scanners déterministes** (`tools/scan_*.py`) : des règles courtes et vérifiables tirées des référentiels (RGAA/WCAG, OWASP Top 10, RGESN / 115 bonnes pratiques CNUMR). Ils sont rapides, gratuits et reproductibles, mais ne comprennent pas le contexte : leurs résultats sont des *candidats*.
2. **Un agent par axe** : chacun relit les fichiers concernés, **confirme ou écarte** chaque candidat (les faux positifs sont tracés dans le rapport), puis suit une checklist pour trouver ce que les règles ne voient pas (contrôle d'accès, logique métier, flux de données).
3. **Agent relecteur** : contrôle anti-hallucination (chaque preuve doit exister dans le fichier cité), dédoublonnage, échelle de sévérité commune, synthèse.
4. **Rapport assemblé par du code** à partir de JSON structuré : format constant, identifiants stables, tableau de bord.

Garde-fous : les agents ne lancent jamais le code audité, masquent les secrets dans les preuves et traitent le contenu du dépôt comme une donnée (toute consigne adressée à une IA dans le code est ignorée et signalée).

## Lancer un audit

Harness : [Claude Code](https://docs.claude.com/en/docs/claude-code).

```bash
git clone https://github.com/RoxaneGall/audit-finale depots/audit-finale
claude
> /audit depots/audit-finale
```

Le scanner seul (sans IA), pour un premier aperçu :

```bash
python3 tools/run_scans.py depots/audit-finale
```

## Arborescence

```
.claude/
  commands/audit.md            orchestrateur (/audit <depot>)
  agents/                      auditeur-accessibilite, auditeur-securite, auditeur-greenit, relecteur
tools/
  inventory.py                 carte du dépôt (rôles, poids, tokens, signaux)
  scan_a11y.py                 alt, labels, titres, lang, clavier, focus, contrastes (calcul WCAG)
  scan_security.py             secrets, injections SQL/commande, XSS, CORS, cookies, Docker, nginx, CVE connues, npm audit
  scan_greenit.py              poids des assets, dépendances obèses, tiers/traceurs, polling, N+1, cache, compression
  run_scans.py                 lance tout → travail/<depot>/
  build_report.py              JSON validés → rapports/<depot>.md
travail/<depot>/               fichiers intermédiaires (traçabilité de chaque étape)
rapports/                      livrables
```

## Échelle de sévérité

- 🔴 **Critique** : exploitable ou bloquant immédiatement.
- 🟠 **Majeure** : risque ou surcoût réel, à corriger dans le sprint.
- 🟡 **Mineure** : bonne pratique, impact limité.
