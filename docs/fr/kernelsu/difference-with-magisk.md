---
sidebar: { group: KernelSU, order: 5 }
description: Similitudes et différences entre les modules KernelSU et Magisk, couvrant le format de module commun, les scripts de démarrage et le comportement propre à KernelSU.
---

# Différences avec Magisk {#title}

Les modules KernelSU et Magisk partagent un format commun, mais les deux
systèmes gèrent différemment l’installation, le montage et le démarrage. Si vous
souhaitez que votre module fonctionne avec les deux, tenez compte des
différences ci-dessous.

## Similitudes {#similarities}

- **Format des modules** : les deux empaquettent les modules sous forme de
  fichiers ZIP avec des structures presque identiques.
- **Répertoire d’installation** : les deux installent les modules dans
  `/data/adb/modules`.
- **Modifications systemless** : les deux permettent aux modules de modifier les
  fichiers visibles sous `/system` sans modifier la partition elle-même.
- `post-fs-data.sh` s’exécute au même stade et se comporte de la même manière
  dans les deux systèmes.
- `service.sh` s’exécute également au même stade et se comporte de la même
  manière dans les deux systèmes.
- Les deux utilisent le même format `system.prop`.
- Les deux utilisent le même format `sepolicy.rule`.
- **BusyBox** : les deux exécutent les scripts en mode autonome de BusyBox.

## Différences {#differences}

Pour savoir quel système exécute votre module, vérifiez la variable
d’environnement `KSU`. KernelSU la définit à `true` dans les scripts de module,
notamment `customize.sh`, `post-fs-data.sh` et `service.sh`.

1. KernelSU ne prend pas en charge l’installation de modules en mode recovery.
2. KernelSU n’inclut pas Zygisk, mais vous pouvez exécuter des modules Zygisk
   avec [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Montage des modules** : Magisk gère le montage en interne. KernelSU le
   délègue à un [métamodule](/kernelsu/metamodule). Pour monter les fichiers
   d’un module, installez un métamodule tel que `meta-overlayfs`.
4. KernelSU fournit BusyBox à l’emplacement `/data/adb/ksu/bin/busybox`, tandis
   que Magisk utilise `/data/adb/magisk/busybox`. **Le chemin de BusyBox dans
   KernelSU est un détail d’implémentation et peut changer.**
5. KernelSU exécute `boot-completed.sh` une fois le démarrage d’Android terminé.
6. KernelSU exécute `post-mount.sh` une fois le montage des modules terminé.
7. KernelSU exécute `emulated-soft-reboot.sh` avant l’arrêt des services de
   l’espace utilisateur lors d’un [redémarrage
   logiciel](/kernelsu/module#soft-reboot).
8. KernelSU prend en charge l’[injection
   initrc](/kernelsu/module#initrc-injection). Les modules peuvent enregistrer
   des services Android, définir des déclencheurs de propriétés et exécuter
   d’autres actions init d’Android sans modifier la partition système.
9. KernelSU ajoute une [étape preinit](/kernelsu/module#preinit) qui s’exécute
   **avant qu’Android charge la stratégie SELinux et avant que `init` analyse
   `init.rc`**. À ce stade, les modules peuvent charger des modules de kernel,
   exécuter des programmes liés statiquement ou écrire dans `procfs` et `sysfs`.
