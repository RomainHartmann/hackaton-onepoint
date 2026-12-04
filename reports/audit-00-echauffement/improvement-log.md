# Journal d'auto-amélioration : `audit-00-echauffement`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 24 | 0 | 6 | 4 | Accessibilité 9/10, Sécurité 8/10, Green IT 6/10 | 5 |

## Round 1

**Règles apprises :**
- LEARNED-46 [a11y] (mineure) Un <input> qui collecte une donnée personnelle de l'utilisateur (email, nom, téléphone, adresse) doit porter l'attribut autocomplete avec le jeton adapté (email, name, tel…) ; sinon le signaler (WCAG 1.3.5).
- LEARNED-47 [security] (mineure) Dans un fichier JS côté client, signaler tout chargement de service tiers (carte, vidéo, polices, widget) déclenché automatiquement au chargement de la page sans clic ni consentement : l'IP du visiteur est transmise au tiers (RGPD).
- LEARNED-48 [security] (mineure) Une clé d'API destinée au navigateur (ex. Google Maps `AIza…`) est publique par nature : la classer en mineure/majeure et recommander de la restreindre par référent HTTP et par API, sauf si elle donne accès à des API serveur ou facturées sans restriction.
- LEARNED-49 [green] (mineure) Dans une page HTML ou CSS, comparer la largeur d'affichage d'une image (attribut width ou règle CSS width en px) à son poids : une image matricielle de plus de 100 Ko affichée à moins de 300 px est surdimensionnée, il faut la redimensionner ou fournir un srcset.
- LEARNED-50 [green] (mineure) Dans un script, signaler tout chargement immédiat (au chargement de la page) d'un SDK tiers lourd (cartes, vidéo, chat) dont le conteneur n'est pas en haut de page ; préférer un chargement à la demande (IntersectionObserver ou clic).

**Faux positifs signalés :**
- F015 : Un fetch par seconde d'un JSON statique ne nomme aucun déclencheur contrôlé par un attaquant ni aucun impact de sécurité (chaque visiteur ne charge que sa propre page). C'est une question de sobriété et de charge réseau.
- F017 : C'est faux : la page utilise jQuery, puisque script.js inclus à la ligne 64 appelle $() aux lignes 31, 36 et 52. ouvrirCommande() appelle elle-même $("#panneau-commande"). Le vrai problème (bibliothèque entière pour 3 usages triviaux) est déjà couvert par F018. Seul le détail « version non minifiée » (jquery-3.7.1.js) est exact, mais il ne justifie pas un constat majeur séparé.
- F023 : La règle LEARNED-30 vise un script commun à plusieurs pages qui initialise un widget sans vérifier que son conteneur est présent. Ici il n'y a qu'une page, #carte existe (index.html:56) et elle est visible (style.css:67-70, hauteur de 300 px, pas de display:none). La carte est donc bien affichée. Le vrai gaspillage est le chargement immédiat d'un widget placé sous la ligne de flottaison, signalé dans les oublis.
- F024 : C'est un doublon de F021 (mêmes polices Google Fonts), et l'argument est faux : l'URL Google Fonts contient déjà display=swap, donc font-display est bien appliqué. L'absence de @font-face local est normale quand on passe par la feuille Google Fonts.

