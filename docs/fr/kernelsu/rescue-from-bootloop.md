---
sidebar: { group: KernelSU, order: 5 }
description: Comment récupérer un appareil Android à la suite d’un bootloop causé par le flash d’une image de démarrage KernelSU ou par l’installation d’un module défectueux.
---

# Récupération après un bootloop

Lors de la mise à jour d’un appareil, il peut arriver que celui-ci devienne «
briqué ». En théorie, si vous utilisez uniquement fastboot pour flasher la
partition boot ou si vous installez des modules incompatibles qui empêchent
l’appareil de démarrer, il peut être restauré par des opérations appropriées. Ce
document vise à fournir des méthodes d’urgence pour vous aider à récupérer un
appareil « briqué ».

## Brickage dû au flash de la partition boot

Dans KernelSU, les situations suivantes peuvent provoquer un brickage au
démarrage lors du flash de la partition boot :

1. Vous avez flashé une image de démarrage au mauvais format. Par exemple, si le
   format de démarrage de votre appareil est `gz`, mais que vous avez flashé une
   image au format `lz4`, l’appareil ne démarrera pas.
2. Votre appareil doit désactiver la vérification AVB pour démarrer
   correctement, ce qui nécessite généralement d’effacer toutes les données de
   l’appareil.
3. Votre kernel contient des bogues ou n’est pas compatible avec le flash de
   votre appareil.

Quelle que soit la situation, vous pouvez récupérer votre appareil en **flashant
l’image de démarrage d’origine**. C’est pourquoi, au début du guide
d’installation, nous recommandons vivement de sauvegarder votre image de
démarrage d’origine avant de flasher. Si vous ne l’avez pas sauvegardée, vous
pouvez obtenir l’image de démarrage d’usine auprès d’autres utilisateurs
possédant le même appareil ou dans le micrologiciel officiel.

## Brickage dû aux modules

L’installation de modules peut être l’une des causes les plus fréquentes de
brickage de votre appareil, mais nous devons vous avertir sérieusement :
**N’INSTALLEZ PAS DE MODULES PROVENANT DE SOURCES INCONNUES !** Comme les
modules disposent des privilèges root, ils peuvent causer des dommages
irréversibles à votre appareil !

### Modules normaux

Si vous avez flashé un module dont l’innocuité a été prouvée mais qui empêche
votre appareil de démarrer, cette situation est facilement récupérable dans
KernelSU sans aucune inquiétude. KernelSU dispose de mécanismes intégrés pour
secourir votre appareil, notamment les suivants :

#### Secours en appuyant sur le bouton Volume bas {#volume-down}

Vous pouvez essayer d’utiliser le **mode sans échec** pour secourir votre
appareil. Après être entré dans le mode sans échec, tous les modules sont
désactivés.

Il existe deux façons d’entrer dans le mode sans échec :

1. Le mode sans échec intégré de certains systèmes : certains systèmes disposent
   d’un mode sans échec intégré accessible en appuyant longuement sur le bouton
   Volume bas. Dans d’autres systèmes (comme MIUI/HyperOS), le mode sans échec
   peut être activé depuis le Recovery. Lors de l’entrée dans le mode sans échec
   du système, KernelSU entre également dans ce mode et désactive
   automatiquement les modules.
2. Le mode sans échec intégré de KernelSU : dans ce cas, la méthode consiste à
   **appuyer plus de trois fois de suite sur la touche Volume bas** après le
   premier écran de démarrage. Notez qu’il faut appuyer puis relâcher, appuyer
   puis relâcher, appuyer puis relâcher, et non maintenir la pression.

Après être entré dans le mode sans échec, tous les modules de la page Modules du
gestionnaire KernelSU seront désactivés. Vous pouvez toutefois toujours
effectuer l’opération « désinstaller » pour supprimer les modules susceptibles
de causer des problèmes.

Le mode sans échec intégré est implémenté dans le kernel, il n’y a donc aucun
risque de manquer des événements importants en raison d’une interception.
Cependant, pour les kernels non GKI, une intégration manuelle du code peut être
nécessaire. Reportez-vous pour cela à la documentation officielle.

<!-- warning -->

KernelSU enregistre un écouteur de touches de volume lors de l’initialisation du
module de kernel (chargé lorsque le kernel exécute le processus init en mode
LKM) et le désenregistre au stade `on_post_fs_data` (avant l’animation de
démarrage). Vous devez repérer le bon moment et appuyer rapidement trois fois
sur la touche Volume bas après le premier écran de démarrage. Si l’appareil
démarre rapidement ou si l’opération n’est pas effectuée à temps, le mode sans
échec risque de ne pas être déclenché.

Si le module écrit du code déraisonnable dans initrc empêchant l’appareil de
démarrer, ce code sera tout de même exécuté en mode sans échec.

<!-- /warning -->

#### Secours manuel {#manual-rescue}

Lorsque le mode sans échec ne peut pas résoudre le problème, vous pouvez essayer
un secours manuel. Choisissez les méthodes suivantes selon l’état de l’appareil.

**Méthode 1 : gérer les modules avec ksud via ADB**

Si l’appareil peut obtenir un shell root via ADB, vous pouvez utiliser
directement la ligne de commande `ksud` pour désactiver ou désinstaller le
module problématique :

<!-- tip -->

Après avoir monté les partitions `metadata` et `data`, vous pouvez exécuter la
commande `/data/adb/ksud` en mode Recovery pour gérer les modules.

Comme les appareils GKI partagent `init`, le module de kernel KernelSU sera
toujours chargé en mode Recovery, vous devriez donc pouvoir utiliser normalement
la plupart des fonctionnalités de `ksud` (comme la définition des
fonctionnalités).

<!-- /tip -->

```
adb shell
su
ksud module list          # List all modules
ksud module disable <id>  # Disable problematic module
ksud module uninstall <id> # Or uninstall directly
reboot
```

**Méthode 2 : nettoyage manuel via Recovery**

Si vous ne pouvez pas entrer dans le système (même ADB ne peut pas se
connecter), vous avez besoin d’un Recovery tiers (comme TWRP) sur l’appareil.

Le chargement des modules de KernelSU dépend du fichier d’injection init.rc côté
kernel et du processus ksud dans l’espace utilisateur. Après avoir supprimé ces
fichiers et redémarré, KernelSU ne chargera aucun module.

**Étapes à suivre :**

1. Entrez dans le Recovery (comme TWRP).
2. Montez la partition data :
   ```
   mount /data
   ```
   (Vous devrez peut-être d’abord déchiffrer la partition data. L’opération
   spécifique dépend de l’appareil et de la méthode de déchiffrement.)
3. Supprimez ksud pour empêcher le chargement des modules :
   ```
   rm -f /data/adb/ksud
   ```
4. (Facultatif) Montez la partition metadata et supprimez le fichier d’injection
   init.rc généré par le module :
   ```
   mount /metadata
   rm -f /metadata/ksu/modules.rc
   rm -f /metadata/watchdog/ksu/modules.rc
   ```
5. Redémarrez l’appareil :
   ```
   reboot
   ```

KernelSU ignorera le chargement de tous les modules après le redémarrage. Après
être entré dans le système, vous pouvez rouvrir le gestionnaire KernelSU pour
traiter les problèmes de modules.

### Formater les données ou modules malveillants

Si les méthodes ci-dessus ne permettent pas de secourir votre appareil, il est
très probable que le module que vous avez installé effectue des opérations
malveillantes ou ait endommagé votre appareil d’une autre manière. Dans ce cas,
il n’y a que deux recommandations :

1. Effacez les données et flashez entièrement le système officiel.
2. Consultez le service après-vente.
