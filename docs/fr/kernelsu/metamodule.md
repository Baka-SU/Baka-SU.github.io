---
sidebar: { parent: /kernelsu/module }
description: Les métamodules sont des modules KernelSU enfichables qui contrôlent le montage et l’installation des modules ordinaires. Apprenez à en utiliser un, comme meta-overlayfs, ou à créer le vôtre.
---

# Métamodule

Les métamodules sont une fonctionnalité révolutionnaire de KernelSU qui
transfère les capacités essentielles du système de modules du cœur vers des
modules enfichables. Ce changement architectural préserve la stabilité et la
sécurité de KernelSU tout en libérant un plus grand potentiel d’innovation pour
l’écosystème des modules.

## Qu’est-ce qu’un métamodule ?

Un métamodule est un type particulier de module KernelSU qui fournit les
fonctionnalités d’infrastructure essentielles au système de modules.
Contrairement aux modules ordinaires qui modifient les fichiers système, les
métamodules contrôlent *la manière dont* les modules ordinaires sont installés
et montés.

Les métamodules constituent un mécanisme d’extension à base de plug-ins qui
permet de personnaliser entièrement l’infrastructure de gestion des modules de
KernelSU. En déléguant la logique de montage et d’installation aux métamodules,
KernelSU évite d’être un point de détection fragile tout en permettant diverses
stratégies d’implémentation.

**Caractéristiques principales :**

- **Rôle d’infrastructure** : les métamodules fournissent des services dont
  dépendent les modules ordinaires
- **Instance unique** : un seul métamodule peut être installé à la fois
- **Exécution prioritaire** : les scripts du métamodule s’exécutent avant ceux
  des modules ordinaires
- **Hooks spéciaux** : fournit trois scripts de hook pour l’installation, le
  montage et le nettoyage

## Pourquoi les métamodules ?

Les solutions root traditionnelles intègrent la logique de montage dans leur
cœur, ce qui les rend plus faciles à détecter et plus difficiles à faire
évoluer. L’architecture à métamodules de KernelSU résout ces problèmes grâce à
la séparation des responsabilités.

**Avantages stratégiques :**

- **Surface de détection réduite** : KernelSU lui-même n’effectue pas de
  montages, ce qui réduit les vecteurs de détection
- **Stabilité** : le cœur reste stable tandis que les implémentations de montage
  peuvent évoluer
- **Innovation** : la communauté peut développer des stratégies de montage
  alternatives sans créer de fork de KernelSU
- **Choix** : les utilisateurs peuvent sélectionner l’implémentation qui répond
  le mieux à leurs besoins

**Flexibilité de montage :**

- **Aucun montage** : pour les utilisateurs qui n’ont que des modules sans
  montage, évitez entièrement la surcharge de montage
- **Montage OverlayFS** : approche traditionnelle avec prise en charge d’une
  couche lecture-écriture (via `meta-overlayfs`)
- **Magic mount** : montage compatible Magisk pour une meilleure compatibilité
  des applications
- **Implémentations personnalisées** : superpositions basées sur FUSE, montages
  VFS personnalisés ou approches entièrement nouvelles

**Au-delà du montage :**

- **Extensibilité** : ajoutez des fonctionnalités telles que la prise en charge
  des modules de kernel sans modifier le cœur de KernelSU
- **Modularité** : mettez à jour les implémentations indépendamment des versions
  de KernelSU
- **Personnalisation** : créez des solutions spécialisées pour des appareils ou
  des cas d’utilisation spécifiques

<!-- warning title -->

À RETENIR

Sans métamodule installé, les modules **NE SERONT PAS** montés. Les nouvelles
installations de KernelSU nécessitent l’installation d’un métamodule (tel que
`meta-overlayfs`) pour que les modules fonctionnent.

<!-- /warning -->

## Pour les utilisateurs

### Installer un métamodule

Installez un métamodule de la même manière que les modules ordinaires :

1. Téléchargez le fichier ZIP du métamodule (par exemple, `meta-overlayfs.zip`)
2. Ouvrez l’application KernelSU Manager
3. Appuyez sur le bouton d’action flottant (➕)
4. Sélectionnez le fichier ZIP du métamodule
5. Redémarrez votre appareil

Le métamodule `meta-overlayfs` est l’implémentation de référence officielle qui
fournit un montage de modules traditionnel basé sur overlayfs avec prise en
charge d’images ext4.

### Vérifier le métamodule actif

Vous pouvez vérifier quel métamodule est actuellement actif sur la page Modules
de l’application KernelSU Manager. Le métamodule actif sera affiché dans votre
liste de modules avec sa désignation spéciale.

### Désinstaller un métamodule

<!-- danger title -->

AVERTISSEMENT

La désinstallation d’un métamodule affectera **TOUS** les modules. Après sa
suppression, les modules ne seront plus montés tant que vous n’aurez pas
installé un autre métamodule.

<!-- /danger -->

Pour désinstaller :

1. Ouvrez KernelSU Manager
2. Trouvez le métamodule dans votre liste de modules
3. Appuyez sur désinstaller (un avertissement spécial s’affichera)
4. Confirmez l’action
5. Redémarrez votre appareil

Après la désinstallation, vous devez installer un autre métamodule si vous
souhaitez que les modules continuent de fonctionner.

### Contrainte d’un seul métamodule

Un seul métamodule peut être installé à la fois. Si vous essayez d’installer un
second métamodule, KernelSU empêchera l’installation pour éviter les conflits.

Pour changer de métamodule :

1. Désinstallez tous les modules ordinaires
2. Désinstallez le métamodule actuel
3. Redémarrez
4. Installez le nouveau métamodule
5. Réinstallez vos modules ordinaires
6. Redémarrez à nouveau

## Pour les développeurs de modules

Si vous développez des modules KernelSU ordinaires, vous n’avez pas à vous
soucier outre mesure des métamodules. Vos modules fonctionneront tant que les
utilisateurs ont installé un métamodule compatible (comme `meta-overlayfs`).

**Ce que vous devez savoir :**

- **Le montage nécessite un métamodule** : le répertoire `system` de votre
  module ne sera monté que si l’utilisateur a installé un métamodule fournissant
  la fonctionnalité de montage
- **Aucune modification du code n’est nécessaire** : les modules existants
  continuent de fonctionner sans modification

<!-- tip -->

Si vous connaissez le développement de modules Magisk, vos modules
fonctionneront de la même manière dans KernelSU lorsqu’un métamodule est
installé, car celui-ci fournit un montage compatible Magisk.

<!-- /tip -->

## Pour les développeurs de métamodules

Créer un métamodule vous permet de personnaliser la façon dont KernelSU gère
l’installation, le montage et la désinstallation des modules.

### Exigences de base

Un métamodule est identifié par une propriété spéciale dans son fichier
`module.prop` :

```txt
id=meta-example
name=My Custom Metamodule
version=1.0
versionCode=1
author=Your Name
description=Custom module mounting implementation
metamodule=1
```

**Exigences clés :**

- La propriété `metamodule=1` (ou `metamodule=true`) marque ce module comme un
  métamodule. Sans cette propriété, le module sera traité comme un module
  ordinaire.
- **Convention de nommage** : il est fortement recommandé de nommer l’ID de
  votre métamodule en commençant par `meta-` (par exemple, `meta-overlayfs`,
  `meta-magicmount`, `meta-custom`). Cela aide les utilisateurs à identifier
  facilement les métamodules et évite les conflits de noms avec les modules
  ordinaires.

### Structure des fichiers

Structure d’un métamodule :

```txt
meta-example/
├── module.prop              (must include metamodule=1)
│
│      *** Metamodule-specific hooks ***
├── metamount.sh             (optional: custom mount handler)
├── metainstall.sh           (optional: installation hook for regular modules)
├── metauninstall.sh         (optional: cleanup hook for regular modules)
│
│      *** Standard module files (all optional) ***
├── customize.sh             (installation customization)
├── post-fs-data.sh          (post-fs-data stage script)
├── service.sh               (late_start service script)
├── boot-completed.sh        (boot completed script)
├── emulated-soft-reboot.sh  (soft reboot script)
├── uninstall.sh             (metamodule's own uninstallation script)
└── [any additional files]
```

Les métamodules peuvent utiliser toutes les fonctionnalités standard des modules
(scripts de cycle de vie, etc.) en plus de leurs hooks spéciaux de métamodule.

### Scripts de hook

Les métamodules peuvent fournir jusqu’à trois scripts de hook spéciaux :

#### 1. metamount.sh - Gestionnaire de montage

**Objectif** : contrôle la façon dont les modules sont montés pendant le
démarrage.

**Moment d’exécution** : voir [Ordre d’exécution](#execution-order) ci-dessous.

**Variables d’environnement :**

- `MODDIR` : chemin du répertoire du métamodule (par exemple,
  `/data/adb/modules/meta-example`)
- Toutes les variables d’environnement standard de KernelSU

**Responsabilités :**

- Monter tous les modules activés de manière systemless
- Vérifier la présence des indicateurs `skip_mount`
- Gérer les exigences de montage spécifiques à chaque module

<!-- danger title -->

EXIGENCE CRITIQUE

Lors des opérations de montage, vous **DEVEZ** définir le nom de la source/du
périphérique sur `"KSU"`. Cela permet d’identifier les montages comme
appartenant à KernelSU.

**Exemple (correct) :**

```sh
mount -t overlay -o lowerdir=/lower,upperdir=/upper,workdir=/work KSU /target
```

**Pour les API de montage modernes**, définissez la chaîne source :

```rust
fsconfig_set_string(fs, "source", "KSU")?;
```

Cela est essentiel pour que KernelSU puisse identifier et gérer correctement ses
montages.

<!-- /danger -->

**Exemple de script :**

```sh
#!/system/bin/sh
MODDIR="${0%/*}"

# Example: Simple bind mount implementation
for module in /data/adb/modules/*; do
    if [ -f "$module/disable" ] || [ -f "$module/skip_mount" ]; then
        continue
    fi

    if [ -d "$module/system" ]; then
        # Mount with source=KSU (REQUIRED!)
        mount -o bind,dev=KSU "$module/system" /system
    fi
done
```

#### 2. metainstall.sh - Hook d’installation

**Objectif** : personnaliser la façon dont les modules ordinaires sont
installés.

<!-- warning -->

Si le métamodule fournit `metainstall.sh`, il **doit appeler `install_module`**
dans ce script. Sinon, l’installateur n’exécutera pas le `customize.sh` du
paquet de module ordinaire.

<!-- /warning -->

**Moment d’exécution** : lors de l’installation du module, après l’extraction
des fichiers mais avant la fin de l’installation. Ce script est **sourcé** (et
non exécuté) par l’installateur intégré, de la même manière que `customize.sh`.

**Variables d’environnement et fonctions :**

Ce script hérite de toutes les variables et fonctions de l’`install.sh` intégré
:

- **Variables** : `MODPATH`, `TMPDIR`, `ZIPFILE`, `ARCH`, `API`, `IS64BIT`,
  `KSU`, `KSU_VER`, `KSU_VER_CODE`, `KSU_UAPI_VER`, `KSU_RUNTIME_MODE`,
  `KSU_LATE_LOAD`, `BOOTMODE`, etc.

- **Fonctions** :
  - `ui_print <msg>` - Afficher un message dans la console
  - `abort <msg>` - Afficher une erreur et interrompre l’installation
  - `set_perm <target> <owner> <group> <permission> [context]` - Définir les
    autorisations de fichier
  - `set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]`
  - `install_module` - Appeler le processus d’installation de module intégré

**Cas d’utilisation :**

- Traiter les fichiers du module avant ou après l’installation intégrée (appelez
  `install_module` lorsque vous êtes prêt)
- Déplacer les fichiers du module
- Valider la compatibilité du module
- Mettre en place des structures de répertoires spéciales
- Initialiser les ressources spécifiques au module

**Remarque** : ce script **N’EST PAS** appelé lors de l’installation du
métamodule lui-même.

**Installation à chaud** : KernelSU applique lui-même les demandes
d’[installation à chaud](/kernelsu/module#hot-install) après le retour de
`metainstall.sh`. Si votre métamodule implémente sa propre installation à chaud,
ignorez-la lorsque `KSU_HAS_HOT_INSTALL` vaut `true`.

#### 3. metauninstall.sh - Hook de nettoyage

**Objectif** : nettoyer les ressources lors de la désinstallation de modules
ordinaires.

**Moment d’exécution** : lors de la désinstallation du module, avant la
suppression du répertoire du module.

**Variables d’environnement :**

- `MODULE_ID` : l’ID du module en cours de désinstallation

**Cas d’utilisation :**

- Traiter les fichiers
- Nettoyer les liens symboliques
- Libérer les ressources allouées
- Mettre à jour le suivi interne

**Exemple de script :**

```sh
#!/system/bin/sh
# Called when uninstalling regular modules
MODULE_ID="$1"
IMG_MNT="/data/adb/metamodule/mnt"

# Remove module files from image
if [ -d "$IMG_MNT/$MODULE_ID" ]; then
    rm -rf "$IMG_MNT/$MODULE_ID"
fi
```

### Ordre d’exécution {#execution-order}

Comprendre l’ordre d’exécution au démarrage est essentiel pour le développement
d’un métamodule :

```txt
étape post-fs-data :
  1. Les scripts communs de post-fs-data.d s’exécutent
  2. Élagage des modules, restorecon, chargement de sepolicy.rule
  3. Le post-fs-data.sh du métamodule s’exécute (s’il existe)
  4. Les post-fs-data.sh des modules ordinaires s’exécutent
  5. Chargement de system.prop
  6. Le metamount.sh du métamodule s’exécute
     └─&gt; Monte tous les modules de manière systemless
  7. L’étape post-mount.d s’exécute
     - Scripts communs de post-mount.d
     - post-mount.sh du métamodule (s’il existe)
     - post-mount.sh des modules ordinaires

étape service :
  1. Les scripts communs de service.d s’exécutent
  2. Le service.sh du métamodule s’exécute (s’il existe)
  3. Les service.sh des modules ordinaires s’exécutent

étape boot-completed :
  1. Les scripts communs de boot-completed.d s’exécutent
  2. Le boot-completed.sh du métamodule s’exécute (s’il existe)
  3. Les boot-completed.sh des modules ordinaires s’exécutent
```

**Points clés :**

- `metamount.sh` s’exécute **APRÈS** tous les scripts post-fs-data (ceux du
  métamodule et ceux des modules ordinaires)
- Les scripts de cycle de vie du métamodule (`post-fs-data.sh`, `service.sh`,
  `boot-completed.sh`, `emulated-soft-reboot.sh`) s’exécutent toujours avant les
  scripts des modules ordinaires
- Les scripts communs des répertoires `.d` s’exécutent avant les scripts du
  métamodule
- L’étape `post-mount` s’exécute une fois le montage terminé
- Lors d’un [redémarrage logiciel](/kernelsu/module#soft-reboot), l’étape
  `emulated-soft-reboot` s’exécute avant l’arrêt des services de l’espace
  utilisateur et avant que `post-fs-data` et `metamount.sh` ne s’exécutent à
  nouveau

### Mécanisme de lien symbolique

Lorsqu’un métamodule est installé, KernelSU crée un lien symbolique :

```sh
/data/adb/metamodule -> /data/adb/modules/<metamodule_id>
```

Cela fournit un chemin stable pour accéder au métamodule actif, quel que soit
son ID.

**Avantages :**

- Chemin d’accès cohérent
- Détection facile du métamodule actif
- Simplifie la configuration

### Exemple concret : meta-overlayfs

Le métamodule `meta-overlayfs` est l’implémentation de référence officielle. Il
illustre les bonnes pratiques de développement d’un métamodule.

#### Conception

`meta-overlayfs` utilise une **architecture à double répertoire** :

1. **Répertoire de métadonnées** : `/data/adb/modules/`
   - Contient les marqueurs `module.prop`, `disable`, `skip_mount`
   - Rapide à analyser au démarrage
   - Empreinte de stockage réduite

2. **Répertoire de contenu** : `/data/adb/metamodule/mnt/`
   - Contient les fichiers réels des modules (system, vendor, product, etc.)
   - Stocké dans une image ext4 (`modules.img`)
   - Espace optimisé grâce aux fonctionnalités ext4

#### Implémentation de metamount.sh

Voici comment `meta-overlayfs` implémente le gestionnaire de montage :

```sh
#!/system/bin/sh
MODDIR="${0%/*}"
IMG_FILE="$MODDIR/modules.img"
MNT_DIR="$MODDIR/mnt"

# Mount ext4 image if not already mounted
if ! mountpoint -q "$MNT_DIR"; then
    mkdir -p "$MNT_DIR"
    mount -t ext4 -o loop,rw,noatime "$IMG_FILE" "$MNT_DIR"
fi

# Set environment variables for dual-directory support
export MODULE_METADATA_DIR="/data/adb/modules"
export MODULE_CONTENT_DIR="$MNT_DIR"

# Execute the mount binary
# (The actual mounting logic is in a Rust binary)
"$MODDIR/meta-overlayfs"
```

#### Fonctionnalités clés

**Montage OverlayFS :**

- Utilise overlayfs du kernel pour de véritables modifications systemless
- Prend en charge plusieurs partitions (system, vendor, product, system_ext,
  odm, oem)
- Prise en charge d’une couche lecture-écriture via `/data/adb/modules/.rw/`

**Identification de la source :**

```rust
// From meta-overlayfs/src/mount.rs
fsconfig_set_string(fs, "source", "KSU")?;  // REQUIRED!
```

Cela définit `dev=KSU` pour tous les montages overlay, permettant une
identification correcte.

### Bonnes pratiques

Lors du développement de métamodules :

1. **Définissez toujours la source sur « KSU »** pour les opérations de montage
   - le démontage par le kernel et le démontage par zygisksu en ont besoin pour
   s’effectuer correctement
2. **Gérez les erreurs avec élégance** - les processus de démarrage sont
   sensibles au temps
3. **Respectez les indicateurs standard** - prenez en charge `skip_mount` et
   `disable`
4. **Journalisez les opérations** - utilisez `echo` ou la journalisation pour le
   débogage
5. **Testez minutieusement** - les erreurs de montage peuvent provoquer des
   boucles de démarrage
6. **Documentez le comportement** - expliquez clairement ce que fait votre
   métamodule
7. **Fournissez des chemins de migration** - aidez les utilisateurs à passer
   d’autres solutions

### Tester votre métamodule

Avant de publier :

1. **Testez l’installation** sur une installation propre de KernelSU
2. **Vérifiez le montage** avec différents types de modules
3. **Vérifiez la compatibilité** avec les modules courants
4. **Testez la désinstallation** et le nettoyage
5. **Validez les performances de démarrage** (metamount.sh est bloquant !)
6. **Assurez une gestion correcte des erreurs** pour éviter les boucles de
   démarrage

## Questions fréquemment posées

### Ai-je besoin d’un métamodule ?

**Pour les utilisateurs** : uniquement si vous souhaitez utiliser des modules
nécessitant un montage. Si vous n’utilisez que des modules qui exécutent des
scripts sans modifier les fichiers système, vous n’avez pas besoin de
métamodule.

**Pour les développeurs de modules** : non, vous développez les modules
normalement. Les utilisateurs n’ont besoin d’un métamodule que si votre module
nécessite un montage.

**Pour les utilisateurs avancés** : uniquement si vous souhaitez personnaliser
le comportement de montage ou créer des implémentations de montage alternatives.

### Puis-je avoir plusieurs métamodules ?

Non. Un seul métamodule peut être installé à la fois. Cela évite les conflits et
garantit un comportement prévisible.

### Que se passe-t-il si je désinstalle mon seul métamodule ?

Les modules ne seront plus montés. Votre appareil démarrera normalement, mais
les modifications des modules ne s’appliqueront pas tant que vous n’aurez pas
installé un autre métamodule.

### meta-overlayfs est-il requis ?

Non. Il fournit un montage overlayfs standard compatible avec la plupart des
modules. Vous pouvez créer votre propre métamodule si vous avez besoin d’un
comportement différent.

## Voir aussi

- [Guide des modules](/kernelsu/module) - Développement général des modules
- [Différences avec Magisk](/kernelsu/difference-with-magisk) - Comparaison
  entre KernelSU et Magisk
- [Comment compiler](/guide/build) - Compiler KernelSU à partir des sources
