# Fjordkraft / Fortum Norge

Prix spot de l'électricité plus la marge de votre fournisseur, pour les contrats « spot + marge » Fjordkraft / Fortum Norge.

## Installation

Cherchez **Fjordkraft / Fortum Norge** dans le store des intégrations externes et cliquez sur **Installer**.

## Configuration

Les prix viennent du service gratuit [hvakosterstrommen.no](https://www.hvakosterstrommen.no/strompris-api) (prix spot Nord Pool) : ni compte ni mot de passe. L'intégration ne se connecte **pas** à votre compte Fjordkraft.

- **Zone de prix** (NO1 à NO5) : la zone de votre logement.
- **Marge (øre/kWh)** : le påslag de votre contrat, hors TVA.
- **TVA** : incluse (25 %) ou exclue. La zone NO4 est exonérée.
- **Intervalle de rafraîchissement** : 60 à 3600 secondes.

Le bouton **Tester le service de prix** vérifie la connexion. Norvège uniquement, accès cloud (internet requis).

## Utilisation

L'appareil _Fjordkraft / Fortum Norge (spot + margin)_ expose le prix actuel, le prix spot actuel, le prix suivant et la moyenne du jour, en NOK/kWh avec historique. Ajoutez-le à votre tableau de bord comme n'importe quel appareil.

## Scènes et tableaux de bord

- **Déclencheur** _Niveau de prix changé_ : émis quand le prix devient bas, normal ou élevé par rapport à la moyenne du jour (sous 80 %, au-dessus de 120 %). Variables : `level`, `previous_level`, `price`, `average`, `area`.
- **Déclencheur** _Prix de demain publiés_ : émis une fois par jour, vers 13 h. Variables : `date`, `average`, `min`, `max`, `area`.
- **Action** _Actualiser les prix_ : lit les prix maintenant ; sorties `price`, `level`, `area`.
- **Widget** _Prix de l'électricité_ : prix actuel, niveau, courbe du jour et bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-fjordkraft-fortum-norge/issues).
