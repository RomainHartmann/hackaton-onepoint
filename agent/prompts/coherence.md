<!-- Prompt du contrôle de cohérence front ↔ routes : un appel par dépôt (agent/audit.py, crossfile_prompt).
     Rendu par llm.prompt("coherence", section, **valeurs) : chaque {{placeholder}} est remplacé tel quel, un placeholder sans valeur fait échouer le rendu.
     Placeholders : arborescence, routes, urls.
     Le texte avant la première ligne « section » est le prompt ; chaque section est un bloc ajouté par le code.
     Le dernier saut de ligne avant chaque ligne « section » (et en fin de fichier) n'appartient pas au texte. -->
Tu vérifies la cohérence entre les fichiers d'un dépôt web. Voici, extraits automatiquement :
1. les URL internes appelées par le front ou les gabarits (fetch, liens, formulaires, redirections, images/scripts locaux) ;
2. les routes déclarées côté serveur (avec leurs préfixes de montage `use`) et le dossier servi en statique ;
3. la liste des fichiers du dépôt.

Trouve chaque référence qui pointe vers une route ou un fichier qui N'EXISTE PAS (méthode HTTP comprise), en tenant compte
des préfixes de montage, des paramètres (`:id`), du dossier statique et des URL construites par concaténation.
Ne signale que les cas certains ; en cas de doute (URL dynamique impossible à résoudre, route d'un service externe), ne signale rien.
Pour chaque cas : `file` et `line` de la référence, `snippet` = copie exacte d'un extrait de cette ligne, `description` = ce qui
manque et la conséquence pour l'utilisateur, `fix` = la correction. Axe : `a11y` si un parcours utilisateur est bloqué (page ou action
impossible), `green` si c'est seulement une requête perdue, `security` si cela révèle un contrôle d'accès incohérent
(ces cas sont rangés à part dans le rapport, hors des axes). Sévérité : critique si une fonctionnalité principale est inutilisable, majeure sinon.
N'en signale pas pour du code mort (fonction jamais appelée).

URL appelées :
{{urls}}

Routes déclarées :
{{routes}}

Fichiers du dépôt :
{{arborescence}}
