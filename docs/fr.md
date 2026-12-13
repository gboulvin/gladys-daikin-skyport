# Daikin Skyport

Thermostats Daikin ONE+ (Skyport) : température, consigne, mode et ventilation

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Daikin Skyport** et cliquez sur **Installer**.
3. Attendez que le conteneur démarre : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration**, saisissez l'email et le mot de passe de votre compte Daikin ONE, puis enregistrez. Les thermostats passent par le cloud Daikin (Skyport n'a pas d'API locale) : une connexion internet est nécessaire. L'intervalle de rafraîchissement est de 5 minutes par défaut (1 minute minimum). Le bouton **Tester la connexion** vérifie le compte.

## Utilisation

Ouvrez l'onglet **Découverte** : chaque thermostat du compte est listé, ajoutez ceux que vous voulez. Chaque thermostat expose la température intérieure et extérieure, l'humidité intérieure, la consigne (10 à 32 °C, appliquée à la consigne de chauffage ou de climatisation selon le mode en cours et maintenue par-dessus le programme), le mode (0 arrêt, 1 chauffage, 2 clim, 3 auto), l'état de fonctionnement (0 repos, 1 chauffe, 2 refroidit, 3 ventilation) et la ventilation (0 auto, 1 marche, 2 programme, plus la vitesse 0 basse, 1 moyenne, 2 haute).

## Scènes et tableaux de bord

**Déclencheurs** : _Mode du thermostat modifié_ et _État du thermostat modifié_ (chauffe, refroidit, ventilation, repos), avec filtres et variables. **Actions** : _Régler le mode du thermostat_, _Régler la consigne du thermostat_ et _Rafraîchir les thermostats_. **Widget** : _Thermostats_ affiche température, consigne, mode et état, avec un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-daikin-skyport/issues).
