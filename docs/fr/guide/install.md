---
description: "Choisir le fichier APK du gestionnaire BakaSU adapté à votre appareil, comparer les méthodes d'installation LKM et AnyKernel3, et apprendre à patcher manuellement le fichier boot.img."
sidebar: { "label": "Installation", "order": 0, "group": "Introduction", "collapsed": false }
---

# Installer BakaSU {#install}

<!-- tip -->

Ce guide part du principe que les bases du flashage de micrologiciel et la
récupération en cas de blocage (brick) de l'appareil sont déjà acquises. Cette
section de la documentation ne sera donc pas excessivement détaillée.

<!-- /tip -->

## Obtenir le gestionnaire {#Get-manager}

Dernière version stable du gestionnaire : [![Dernière
version](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

Par ailleurs, la version actuellement en cours de développement du gestionnaire
peut être obtenue via
[`le lien de la dernière compilation \"nightly\"`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
ou par les
[`Actions GitHub`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Le lien vers la dernière compilation \"nightly\" permet de télécharger les
fichiers sans avoir à se connecter avec un compte GitHub)

<!-- /tip -->

<!-- warning -->

À l'exception de la branche **main**, toutes les branches du depôt GitHub sont
des branches de test. Sauf demande contraire, ne pas envoyer de retours aux
contributeurs lors de l'utilisation de ces branches.

<!-- /warning -->

### Fichiers du gestionnaire {#manager-files}

Les artefacts de version de BakaSU comportent désormais quelques indications
dans leurs noms de fichiers selon la syntaxe suivante :

- `arm64` (sans `wear`) est recommandé pour **la plupart des appareils**.
- `-wear` désigne le gestionnaire pour accessoires connectés - montres en
  général - (Wear OS). Na pas utiliser la version `-wear` pour des appareils
  n'utilisant pas le système Wear OS.
- `universal` désigne un fichier APK universel compatible avec toutes les
  architectures prises en charge. Cependant, sa taille de fichier est nettement
  plus importante que celle des versions spécifiques à une architecture. Il est
  par conséquent conseillé de plutôt télécharger l’APK correspondant à
  l’architecture de l'appareil.

## Installation {#Installation}

BakaSU propose les deux méthodes d’installation suivantes :

### Installation LKM {#LKM}

<!-- tip -->

Cette partie a été déplacée sur [cette page](./install/gki.md#lkm).

<!-- /tip -->

### Installation d'un noyau GKI2/GKI1/Non-GKI (AnyKernel3) {#builtin}

Bien que le gestionnaire BakaSU propose une méthode d’installation `AnyKernel3`
intégrée, cette option ne s’affichera pas si le gestionnaire ne dispose **PAS**
d'un accès superutilisateur (ROOT). Il pourra alors être nécessaire d'effectuer
les étapes suivantes pour l’activer :

1. Flasher AnyKernel3 après l’installation LKM pour accorder l'accès root.

2. Utilisation de `magiskboot` pour patcher manuellement le fichier boot.img.

#### Patch manuel de boot.img {#manual-patch-boot}

<!-- info title -->

Note

Cette partie est directement extraite de la [documentation officielle de
KernelSU](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

La version officielle de `magiskboot` ne s'exécute que sur des appareils
Android. Pour l'exécuter sur un PC, essayer la seconde option.

##### Préparation

1. Obtenir le fichier `boot.img` d’origine de l'appareil. Il peut être obtenu
   auprès du fabricant de l'appareil. L'utilisation de l'outil
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go) pourra
   s'avérer nécessaire.
2. Décompresser le package AnyKernel3 et récupérer le fichier `Image`, qui est
   le fichier contenant le noyau de KernelSU.

##### Utilisation de magiskboot sur un appareil Android {#using-magiskboot-on-Android-devices}

1. Télécharger la dernière version de Magisk depuis les [versions
   GitHub](https://github.com/topjohnwu/Magisk/releases).
2. Renommer le fichier `Magisk-*(version).apk` en `Magisk-*.zip` puis le
   décompresser.
3. Envoyer le fichier `Magisk-*/lib/arm64-v8a/libmagiskboot.so` vers l'appareil
   via ADB avec la commande :
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Envoyer également le fichier boot.img d’origine et le fichier Image
   d’AnyKernel3 vers l'appareil.
5. Entrer dans le shell ADB et exécuter la commande `cd /data/local/tmp/`, puis
   la commande `chmod +x magiskboot`
6. Entrer dans le shell ADB et exécuter la commande `cd /data/local/tmp/`, puis
   exécuter la commande `./magiskboot unpack boot.img` pour décompresser
   `boot.img`. Une fois décompressé, on obtient un fichier `kernel`, qui est le
   noyau d’origine de l'appareil.
7. Remplacer le fichier `kernel` par le fichier `Image` en exécutant la commande
   : `mv -f Image kernel`.
8. Exécuter la commande `./magiskboot repack boot.img` pour reconstruire l’image
   de démarrage. Il en résulte un fichier `new-boot.img`. Flasher ce fichier sur
   l’appareil avec l'utilitaire fastboot.

##### Utilisation de magiskboot sur un PC Windows/MacOS/Linux {#using-magiskboot-on-PC}

1. Télécharger le binaire `magiskboot` correspondant au système d’exploitation
   depuis
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Préparer le fichier `boot.img` d’origine et le fichier `Image` sur le PC.
3. Exécuter la commande `chmod +x magiskboot`.
4. Aller dans le répertoire correspondant, et exécuter la commande
   `./magiskboot unpack boot.img` pour décompresser `boot.img`. On obtient un
   fichier `kernel`, qui est noyau d’origine.
5. Remplacer le fichier `kernel` par le fichier `Image` en exécutant la commande
   : `mv -f Image kernel`.
6. Exécuter la commande `./magiskboot repack boot.img` pour reconstruire l’image
   de démarrage. Il en résulte un fichier `new-boot.img`. Flasher ce fichier sur
   l’appareil avec l'utilitaire fastboot.

<!-- info -->

La version officielle de `magiskboot` s'exécute normalement dans des
environnements `Linux`, un utilisateur de Linux peut donc utiliser la version
officielle.

<!-- /info -->
