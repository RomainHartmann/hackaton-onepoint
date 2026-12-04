<!-- Prompt de la consolidation : un appel par dépôt, sur tous les constats vérifiés (agent/audit.py, consolidate_prompt).
     Rendu par llm.prompt("consolidation", section, **valeurs) : chaque {{placeholder}} est remplacé tel quel, un placeholder sans valeur fait échouer le rendu.
     Placeholders : baremes, constats.
     Le texte avant la première ligne « section » est le prompt ; chaque section est un bloc ajouté par le code.
     Le dernier saut de ligne avant chaque ligne « section » (et en fin de fichier) n'appartient pas au texte. -->
Tu consolides le rapport d'audit d'un dépôt (accessibilité, sécurité, green IT). Les constats ci-dessous sont tous vérifiés dans le code, mais ils ont été produits fichier par fichier : une même cause racine apparaît souvent plusieurs fois.

1. `groups` : regroupe les constats qui ont la MÊME cause racine (même problème sur plusieurs lignes ou fichiers ; une dépendance signalée dans le manifeste et à son import ; un secret dans un fichier de config et dans le code qui le lit ; une même configuration signalée dans deux axes). Ne regroupe pas deux problèmes différents qui partagent seulement un fichier ou un thème. Pour chaque groupe (au moins 2 ids) : un seul axe (celui de l'impact principal), la sévérité selon le barème, une `description` d'une ou deux phrases qui couvre tous les emplacements, et une `fix` concrète sur une ligne qui garde le code corrigé (avant → après) des constats regroupés.
2. `severity_changes` : pour un constat NON regroupé dont la sévérité contredit le barème, donne la sévérité juste et la raison. N'en mets pas si la sévérité est défendable.
3. `not_findings` : les constats que le barème exclut EXPLICITEMENT de leur axe (bonne pratique sans critère WCAG A/AA en échec, mise en cache présentée comme un gaspillage, erreur avalée sans impact de sécurité, corollaire d'un autre constat qui a la même correction). Sois strict : dans le doute, garde le constat.
Ne crée aucun constat et n'invente aucun emplacement. Écris en français.

Barème de sévérité :
{{baremes}}

Constats :
{{constats}}
