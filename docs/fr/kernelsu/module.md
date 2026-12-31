---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Guide de développement des modules KernelSU, incluant la structure des modules, module.prop, l’installateur customize.sh, les scripts de démarrage, le redémarrage logiciel et le mode chargement tardif.
---

# Guide des modules

KernelSU fournit un mécanisme de modules qui permet de modifier le répertoire
système tout en préservant l’intégrité de la partition système. Ce mécanisme est
communément appelé « systemless ».

Le mécanisme de modules de KernelSU est presque identique à celui de Magisk. Si
vous connaissez le développement de modules Magisk, développer des modules
KernelSU est très similaire. Vous pouvez ignorer la présentation des modules
ci-dessous et lire directement [Différences avec
Magisk](/kernelsu/difference-with-magisk).

<!-- warning title -->

MÉTAMODULE NÉCESSAIRE UNIQUEMENT POUR MODIFIER LES FICHIERS SYSTÈME

KernelSU utilise une architecture à [métamodule](/kernelsu/metamodule) pour
monter le répertoire `system`. **Ce n’est que si votre module doit modifier des
fichiers de `/system`** (via le répertoire `system`) que vous devez installer un
métamodule (tel que
[meta-overlayfs](https://github.com/tiann/KernelSU/releases)). Les autres
fonctionnalités de module, comme les scripts, les règles sepolicy et
system.prop, fonctionnent sans métamodule.

<!-- /warning -->

## WebUI

Les modules KernelSU prennent en charge l’affichage d’interfaces et
l’interaction avec les utilisateurs. Pour plus de détails, consultez la
[documentation WebUI](/kernelsu/module-webui).

## Configuration des modules

KernelSU fournit un système de configuration intégré permettant aux modules de
stocker des paramètres clé-valeur persistants ou temporaires. Pour plus de
détails, consultez la [documentation sur la configuration des
modules](/kernelsu/module-config).

## Scripts à usage unique

Un ZIP de module peut aussi être un script à usage unique que le gestionnaire
KernelSU exécute une fois au lieu de l’installer. Pour plus de détails,
consultez la [documentation sur les scripts à usage
unique](/kernelsu/module-script).

## BusyBox

KernelSU est livré avec un binaire BusyBox complet (y compris la prise en charge
complète de SELinux). L’exécutable se trouve à l’emplacement
`/data/adb/ksu/bin/busybox`. Le BusyBox de KernelSU prend en charge le « mode
shell autonome ASH » (ASH Standalone Shell Mode), activable à l’exécution. Ce
que signifie ce mode autonome, c’est que dans le shell `ash` de BusyBox, chaque
commande utilise directement l’applet interne de BusyBox, indépendamment de ce
qui est défini dans `PATH`. Par exemple, des commandes comme `ls`, `rm`, `chmod`
n’utiliseront **PAS** ce qui se trouve dans `PATH` (sous Android, par défaut il
s’agira respectivement de `/system/bin/ls`, `/system/bin/rm` et
`/system/bin/chmod`), mais appelleront directement les applets internes de
BusyBox. Cela garantit que les scripts s’exécutent toujours dans un
environnement prévisible et disposent toujours de la suite complète de
commandes, quelle que soit la version d’Android utilisée. Pour forcer une
commande à _ne pas_ utiliser BusyBox, vous devez appeler l’exécutable avec son
chemin complet.

Chaque script shell exécuté dans le contexte de KernelSU sera lancé dans le
shell `ash` de BusyBox avec le mode autonome activé. Pour ce qui concerne les
développeurs tiers, cela inclut tous les scripts de démarrage et les scripts
d’installation de modules.

Pour ceux qui souhaitent utiliser cette fonctionnalité de mode autonome en
dehors de KernelSU, il existe 2 façons de l’activer :

1. Définir la variable d’environnement `ASH_STANDALONE` sur `1` <br>Exemple :
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Basculer avec les options de ligne de commande
   :<br>`/data/adb/ksu/bin/busybox sh -o standalone <script>`

Pour garantir que tous les shells `sh` exécutés par la suite fonctionnent aussi
en mode autonome, la méthode 1 est préférable (et c’est celle que KernelSU et le
gestionnaire KernelSU utilisent en interne), car les variables d’environnement
sont héritées par les processus enfants.

<!-- tip title -->

DIFFÉRENCE AVEC MAGISK

Le BusyBox de KernelSU utilise désormais le fichier binaire compilé directement
depuis le projet Magisk. **Merci Magisk !** Par conséquent, vous n’avez pas à
vous soucier des problèmes de compatibilité entre les scripts BusyBox de Magisk
et ceux de KernelSU, car ils sont exactement identiques !

<!-- /tip -->

## Modules KernelSU

Un module KernelSU est un dossier placé dans `/data/adb/modules` avec la
structure ci-dessous :

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  &lt;--- The folder is named with the ID of the module
│   │
│   │      *** Module Identity ***
│   │
│   ├── module.prop         &lt;--- This file stores the metadata of the module
│   │
│   │      *** Main Contents ***
│   │
│   ├── system              &lt;--- This folder will be mounted if skip_mount does not exist
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** Status Flags ***
│   │
│   ├── skip_mount          &lt;--- If exists, KernelSU will NOT mount your system folder
│   ├── disable             &lt;--- If exists, the module will be disabled
│   ├── remove              &lt;--- If exists, the module will be removed next reboot
│   │
│   │      *** Optional Files ***
│   │
│   ├── post-fs-data.sh     &lt;--- This script will be executed in post-fs-data
│   ├── post-mount.sh       &lt;--- This script will be executed in post-mount
│   ├── service.sh          &lt;--- This script will be executed in late_start service
│   ├── boot-completed.sh   &lt;--- This script will be executed on boot completed
│   ├── emulated-soft-reboot.sh &lt;--- This script will be executed during soft reboot
|   ├── uninstall.sh        &lt;--- This script will be executed when KernelSU removes your module
|   ├── action.sh           &lt;--- This script will be executed when user click the Action button in KernelSU app
│   ├── system.prop         &lt;--- Properties in this file will be loaded as system properties by resetprop
│   ├── sepolicy.rule       &lt;--- Additional custom sepolicy rules
│   ├── initrc/             &lt;--- .rc files in this directory will be injected into init.rc on boot
│   │   ├── myservice.rc
│   │   └── ...
│   ├── preinit/            &lt;--- preinit.conf and its files, run before SELinux policy is loaded
│   │
│   │      *** Auto Generated, DO NOT MANUALLY CREATE OR MODIFY ***
│   │
│   ├── vendor              &lt;--- A symlink to $MODID/system/vendor
│   ├── product             &lt;--- A symlink to $MODID/system/product
│   ├── system_ext          &lt;--- A symlink to $MODID/system/system_ext
│   │
│   │      *** Any additional files / folders are allowed ***
│   │
│   ├── ...
│   └── ...
|
├── another_module
│   ├── .
│   └── .
├── .
├── .
```

<!-- tip title -->

DIFFÉRENCE AVEC MAGISK

KernelSU ne prend pas en charge Zygisk nativement, il n’y a donc aucun contenu
lié à Zygisk dans le module. Cependant, vous pouvez utiliser
[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) pour prendre en charge les
modules Zygisk. Dans ce cas, le contenu du module Zygisk est identique à celui
pris en charge par Magisk.

<!-- /tip -->

### module.prop

`module.prop` est un fichier de configuration pour un module. Dans KernelSU, si
un module ne contient pas ce fichier, il ne sera pas reconnu comme un module. Le
format de ce fichier est le suivant :

```txt
id=<string>
name=<string>
version=<string>
versionCode=<int>
author=<string>
description=<string>
updateJson=<url> (optional)
actionIcon=<path> (optional)
webuiIcon=<path> (optional)
```

- `id` doit correspondre à cette expression régulière :
  `^[a-zA-Z][a-zA-Z0-9._-]+$`<br> Exemple : ✓ `a_module`, ✓ `a.module`, ✓
  `module-101`, ✗ `a module`, ✗ `1_module`, ✗ `-a-module`<br> C’est
  l’**identifiant unique** de votre module. Vous ne devez pas le modifier une
  fois publié.
- `versionCode` doit être un **entier**. Il sert à comparer les versions.
- Les autres champs non mentionnés ci-dessus peuvent être n’importe quelle
  chaîne **sur une seule ligne**.
- Assurez-vous d’utiliser le type de saut de ligne `UNIX (LF)` et non
  `Windows (CR+LF)` ou `Macintosh (CR)`.
- `actionIcon` et `webuiIcon` sont des chemins d’icône facultatifs utilisés
  comme icônes par défaut pour le raccourci d’action du module et le raccourci
  WebUI dans le gestionnaire. Ces chemins doivent être relatifs au répertoire
  racine du module. Par exemple, `actionIcon=icon/icon.png` sera résolu comme
  `<MODDIR>/icon/icon.png`.

<!-- tip title -->

DESCRIPTION DYNAMIQUE

Le champ `description` peut être remplacé dynamiquement à l’exécution à l’aide
du système de configuration des modules. Consultez [Remplacement de la
description du module](/kernelsu/module-config#overriding-module-description)
pour plus de détails.

<!-- /tip -->

### Scripts shell

Veuillez lire la section [Scripts de démarrage](#boot-scripts) pour comprendre
la différence entre `post-fs-data.sh` et `service.sh`. Pour la plupart des
développeurs de modules, `service.sh` devrait suffire si vous avez simplement
besoin d’exécuter un script au démarrage ; si vous devez exécuter le script une
fois le démarrage terminé, veuillez utiliser `boot-completed.sh`. Si vous
souhaitez effectuer une opération après le montage d’OverlayFS, veuillez
utiliser `post-mount.sh`.

Dans tous les scripts de votre module, veuillez utiliser `MODDIR=${0%/*}` pour
obtenir le chemin du répertoire de base de votre module ; ne codez **PAS** en
dur le chemin de votre module dans les scripts.

<!-- tip title -->

DIFFÉRENCE AVEC MAGISK

Vous pouvez utiliser la variable d’environnement `KSU` pour déterminer si un
script s’exécute dans KernelSU ou Magisk. S’il s’exécute dans KernelSU, cette
valeur sera définie à `true`.

<!-- /tip -->

<!-- tip title -->

DIFFÉRENCE AVEC KERNELSU

Vous pouvez utiliser la variable d’environnement `BAKASU` pour déterminer si un
script s’exécute dans BakaSU. S’il s’exécute dans BakaSU, cette valeur sera
définie à `true`.

<!-- /tip -->

### Répertoire `system`

KernelSU délègue le montage du répertoire `system` à un métamodule. Les exemples
suivants supposent que vous avez installé `meta-overlayfs`, qui utilise
OverlayFS pour superposer le répertoire `system` du module sur `/system` au
démarrage :

1. Un fichier du module est prioritaire sur le fichier système situé au même
   chemin.
2. Les répertoires situés au même chemin fusionnent par défaut.

Si vous souhaitez supprimer un fichier ou un dossier du répertoire système
d’origine, vous devez créer un fichier portant le même nom que le
fichier/dossier dans le répertoire du module en utilisant
`mknod filename c 0 0`. Ainsi, le système OverlayFS « masquera » automatiquement
ce fichier comme s’il avait été supprimé (la partition /system n’est pas
réellement modifiée).

Vous pouvez également déclarer une variable nommée `REMOVE` contenant une liste
de répertoires dans `customize.sh` pour exécuter des opérations de suppression,
et KernelSU exécutera automatiquement `mknod <TARGET> c 0 0` dans les
répertoires correspondants du module. Par exemple :

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

La liste ci-dessus exécutera `mknod $MODPATH/system/app/YouTube c 0 0` et
`mknod $MODPATH/system/app/Bloatware c 0 0` ; `/system/app/YouTube` et
`/system/app/Bloatware` seront supprimés après l’activation du module.

Si vous souhaitez remplacer un répertoire du système, vous devez créer un
répertoire au même chemin dans le répertoire de votre module, puis définir
l’attribut `setfattr -n trusted.overlay.opaque -v y <TARGET>` pour ce
répertoire. Ainsi, le système OverlayFS remplacera automatiquement le répertoire
correspondant dans le système (sans modifier la partition /system).

Vous pouvez déclarer une variable nommée `REPLACE` dans votre fichier
`customize.sh`, qui contient une liste de répertoires à remplacer, et KernelSU
effectuera automatiquement les opérations correspondantes dans le répertoire de
votre module. Par exemple :

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Cette liste créera automatiquement les répertoires `$MODPATH/system/app/YouTube`
et `$MODPATH/system/app/Bloatware`, puis exécutera
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/YouTube` et
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware`. Après
l’activation du module, `/system/app/YouTube` et `/system/app/Bloatware` seront
remplacés par des répertoires vides.

<!-- tip title -->

DIFFÉRENCE AVEC MAGISK

KernelSU laisse le métamodule installé décider comment monter les fichiers.
Magisk utilise son mécanisme intégré Magic Mount (montages bind). Les deux
modifient les fichiers visibles sous `/system` sans modifier la partition
sous-jacente.

<!-- /tip -->

Pour plus d’informations sur la façon dont KernelSU gère le montage, consultez
le [Guide des métamodules](/kernelsu/metamodule).

### system.prop

Ce fichier suit le même format que `build.prop`. Chaque ligne se compose de
`[key]=[value]`.

### sepolicy.rule

Si votre module nécessite des patches sepolicy supplémentaires, veuillez ajouter
ces règles dans ce fichier. Chaque ligne de ce fichier sera traitée comme une
instruction de stratégie.

### Injection initrc {#initrc-injection}

KernelSU fournit un mécanisme permettant d’injecter des directives Android Init
RC personnalisées dans le fichier `init.rc` du système. Cela permet aux modules
d’enregistrer des services Android personnalisés, de définir des déclencheurs de
propriétés ou d’effectuer d’autres actions du langage Init sans modifier la
partition système.

Pendant le démarrage, le module de kernel KernelSU intercepte les appels système
`read()` et `fstat()`. Lorsque le processus init d’Android lit
`/system/etc/init/hw/init.rc`, KernelSU ajoute de manière transparente le
contenu RC personnalisé à la fin du fichier. Le processus init analyse ces
directives injectées exactement comme le contenu d’origine d’init.rc.

Côté espace utilisateur, ksud concatène tous les fichiers `.rc` des modules
activés en un seul fichier `modules.rc`, stocké sur la partition `/metadata`. Ce
fichier est automatiquement régénéré chaque fois que l’état d’un module change
(installation, activation, désactivation, désinstallation, etc.).

#### Fichiers initrc des modules

Créez un sous-répertoire `initrc/` dans le répertoire de votre module et
placez-y vos fichiers `.rc` :

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- Les fichiers doivent avoir l’extension `.rc`.
- Tant que le module est activé, tous les fichiers `.rc` du répertoire `initrc/`
  seront inclus (l’autorisation d’exécution n’est pas requise).
- Les fichiers sont traités par **ordre alphabétique du nom de fichier** dans le
  répertoire, et les modules sont traités par **ordre alphabétique de l’ID de
  module**.

<!-- /tip -->

#### Fichiers initrc généraux

En plus des fichiers RC au niveau du module, vous pouvez placer des fichiers
`.rc` dans le répertoire global :

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

Les fichiers initrc généraux nécessitent l’autorisation d’exécution

Contrairement au répertoire `initrc/` du module, les fichiers de
`/data/adb/initrc.d/` **doivent disposer de l’autorisation d’exécution** pour
être inclus. Les fichiers `.rc` non exécutables seront ignorés sans message.

<!-- /warning -->

Les fichiers généraux de `initrc.d/` sont traités avant tous les fichiers RC des
modules.

#### Exemple

Voici un exemple de fichier `.rc` qui enregistre un service Android personnalisé
:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Si ce fichier est placé à l’emplacement
`/data/adb/modules/mymodule/initrc/myservice.rc`, il enregistrera un service
nommé `myservice` au démarrage et le lancera lorsque `sys.boot_completed=1` sera
atteint.

#### Actualisation manuelle

Vous pouvez déclencher manuellement la régénération de `modules.rc` avec la
commande suivante (les modifications prennent effet au prochain démarrage) :

```sh
ksud initrc refresh
```

<!-- tip -->

- L’injection initrc se produit extrêmement tôt dans le processus de démarrage
  (lorsque init lit init.rc), **avant** l’exécution de post-fs-data et de tout
  script de module.
- Le contenu RC injecté est traité par init comme faisant partie du fichier
  init.rc d’origine, prenant en charge toute la syntaxe du langage Android Init
  (définitions de services, déclencheurs, paramètres de propriétés, etc.).
- L’injection initrc **n’est pas disponible** en **mode chargement tardif**, car
  les hooks d’appel système ne sont pas installés dans ce mode.
- L’injection RC des modules peut être désactivée en passant le paramètre
  `--no-custom-rc` lors du patch de l’image avec ksud.

<!-- /tip -->

### preinit {#preinit}

Un module peut exécuter quelques actions **avant le chargement de la stratégie
SELinux et avant l’analyse d’init.rc**, par exemple pour charger un module de
kernel, exécuter un programme statique ou écrire dans procfs/sysfs. Placez-les
dans un répertoire `preinit/` décrit par `preinit/preinit.conf` :

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud copie tout le répertoire `preinit/` de chaque module activé sur la
partition `/metadata`. Au démarrage suivant, un exécuteur intégré au module de
kernel KernelSU exécute les actions lorsque le premier étage d’init passe la
main à `/system/bin/init selinux_setup`. À ce moment, `/metadata`, `/system` et
`/vendor` sont montés et `/proc`, `/sys` et `/dev` sont disponibles, mais il n’y
a encore ni stratégie, ni service de propriétés, ni ueventd. Les modules sont
traités par ordre alphabétique de leur ID.

#### preinit.conf

Une action par ligne. Les lignes commençant par `#` et les lignes vides sont
ignorées. Les arguments sont séparés par des espaces ; utilisez des guillemets
doubles pour conserver les espaces dans un argument et `\"` / `\\` pour une
guillemet ou une barre oblique inversée littérale. Les variables ne sont **pas**
développées. Les chemins relatifs sont relatifs au répertoire preinit du module.
Les lignes font au plus 4 Ko et le fichier au plus 64 Ko.

| Directive | Syntaxe                           | Signification                                                                                                                                                                                                                                                                                                                |
| --------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod`  | `insmod <ko> [params...]`         | Charge un module de kernel. Les symboles non définis sont recherchés dans les kallsyms du kernel et liés avant `init_module`, afin que le module puisse utiliser des symboles non exportés ; un module qui n’a besoin d’aucune liaison de ce type est chargé avec `finit_module`. Les paramètres sont joints par des espaces |
| `exec`    | `exec [-t <ms>] <prog> [args...]` | Exécute un programme et attend sa fin. Un code de sortie non nul constitue un échec. Le programme est tué après 5000 ms par défaut                                                                                                                                                                                           |
| `write`   | `write <path> <content>`          | Écrit `content` dans un fichier existant, sans saut de ligne final. Destiné à procfs/sysfs                                                                                                                                                                                                                                   |

Ajoutez `?` à une action pour ignorer son échec. Toute autre action en échec
arrête la suite de **ce** module ; le module suivant s’exécute toujours.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Les programmes lancés par `exec` s’exécutent en tant que root avec toutes les
capacités et sans restriction SELinux. Leur répertoire de travail est le
répertoire preinit du module, l’entrée standard est `/dev/null` et les sorties
standard et d’erreur sont transférées vers le journal du kernel ligne par ligne
avec le préfixe `ksu_preinit[<MODID>]:`. L’environnement ne contient que
`KSU=true`, `KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` et
`PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

LIMITES

- Il n’y a pas de shell : seuls les programmes **liés statiquement**
  fonctionnent, `/apex` n’est pas encore monté.
- `/dev` ne contient que les nœuds créés par le premier étage d’init ; ueventd
  n’est pas en cours d’exécution.
- Le chargeur de firmware n’a pas de solution de repli en espace utilisateur ;
  le firmware doit pouvoir être chargé directement depuis `/vendor/firmware` et
  des chemins similaires.
- Les propriétés ne peuvent être ni lues ni définies.
- Seuls les modules du fournisseur du premier étage sont chargés. Un fichier
  `.ko` qui dépend de symboles de vendor_dlkm (chargés au second étage) échoue
  au chargement.
- Rien ne doit rester en cours d’exécution : tous les processus restants à la
  fin de preinit sont tués. L’ensemble de l’étape preinit est limité à 30
  secondes.
- Les modifications prennent effet au **prochain démarrage** ; une installation
  à chaud n’exécute pas preinit.
- Le répertoire et `preinit.conf` (ainsi que les fichiers `.ko` / programmes
  utilisés) doivent appartenir à root et ne pas être modifiables par le groupe
  ou les autres. ksud s’en charge lors de la copie.
- ksud conserve les bits d’autorisation de chaque fichier (moins l’écriture pour
  le groupe/les autres). L’installateur définit les fichiers du module sur
  `0644`, les programmes exécutés par `exec` ont donc besoin de
  `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` dans `customize.sh`.

<!-- /warning -->

#### Espace sur /metadata

`/metadata` est petit (souvent environ 10 Mo) et contient aussi les clés de
chiffrement et l’état OTA. ksud conserve donc au moins 8 Mo libres et utilise au
plus 4 Mo pour preinit. Les modules sont copiés par ordre alphabétique de leur
ID ; un module qui ne tient pas est entièrement ignoré et l’installateur affiche
un avertissement. Vérifiez le résultat avec :

```sh
ksud module preinit status
```

#### Protection contre les bootloops

Avant d’exécuter toute action, l’exécuteur incrémente un compteur de démarrages,
que ksud remet à zéro lorsque le démarrage se termine. Après 3 démarrages
consécutifs qui ne se sont pas terminés, preinit est ignoré et reste désactivé
jusqu’à ce que le contenu preinit d’un module change ou que vous exécutiez :

```sh
ksud module preinit reset
```

preinit n’est pas non plus exécuté en mode charge, et le mode sans échec
désactive tous les modules, ce qui supprime leur contenu preinit pour le
démarrage suivant. Pour sortir manuellement d’une boucle de démarrage, supprimez
`/metadata/vold/ksu/preinit` (ou `/metadata/watchdog/ksu/preinit`,
`/metadata/ksu/preinit`, selon celui qui existe) depuis le recovery, ou démarrez
l’image d’origine avec `fastboot boot` et supprimez-le dans cet environnement.

<!-- tip -->

- preinit **n’est pas disponible** en **mode chargement tardif** ni sur les
  appareils qui n’utilisent pas d’init en deux étages (appareils lancés avec
  system-as-root avant Android 10).
- Lorsque le kernel en cours d’exécution n’exécute pas preinit (mode chargement
  tardif, `preinit=0`, ou kernel compilé sans cette fonctionnalité), ksud ne
  copie rien dans `/metadata` et `ksud module preinit status` signale les
  modules comme `unsupported`.
- preinit peut être entièrement désactivé avec le paramètre `preinit=0` du
  module de kernel KernelSU, que `ksud boot-patch` / `boot-patch-v2` définissent
  avec `--no-preinit`.
- Toute personne pouvant écrire dans `/metadata` peut exécuter du code aussi
  tôt. N’installez que des modules auxquels vous faites confiance.

<!-- /tip -->

## Installateur de modules

Un installateur de modules KernelSU est un module KernelSU empaqueté sous forme
de fichier ZIP pouvant être flashé dans le gestionnaire KernelSU. L’installateur
de modules KernelSU le plus simple est simplement un module KernelSU compressé
en fichier ZIP.

```txt
module.zip
│
├── customize.sh                       &lt;--- (Optional, more details later)
│                                           This script will be sourced by update-binary
├── ...
├── ...  /* The rest of module's files */
│
```

<!-- warning -->

Les modules KernelSU ne sont **PAS** compatibles avec une installation dans un
Recovery personnalisé !

<!-- /warning -->

### Personnalisation

Si vous devez personnaliser le processus d’installation du module, vous pouvez
éventuellement créer dans l’installateur un script nommé `customize.sh`. Ce
script sera **sourcé** (et non exécuté) par le script de l’installateur de
modules après l’extraction de tous les fichiers et l’application des
autorisations et contextes SELinux par défaut. Cela est très utile si votre
module nécessite une configuration supplémentaire selon l’ABI de l’appareil, ou
si vous devez définir des autorisations/contextes SELinux spéciaux pour certains
fichiers de votre module.

Si vous souhaitez contrôler et personnaliser entièrement le processus
d’installation, déclarez `SKIPUNZIP=1` dans `customize.sh` pour ignorer toutes
les étapes d’installation par défaut. Ainsi, votre `customize.sh` devra tout
installer lui-même.

Le script `customize.sh` s’exécute dans le shell `ash` de BusyBox de KernelSU
avec le mode autonome activé. Les variables et fonctions suivantes sont
disponibles :

#### Variables disponibles

- `KSU` (bool) : variable indiquant que le script s’exécute dans l’environnement
  KernelSU, dont la valeur est toujours vraie. Vous pouvez l’utiliser pour
  distinguer KernelSU de Magisk.
- `BAKASU` (bool) : variable indiquant que le script s’exécute dans
  l’environnement BakaSU, dont la valeur est toujours vraie.
- `KSU_VER` (string) : chaîne de version de KernelSU actuellement installé (par
  exemple `v0.4.0`).
- `KSU_VER_CODE` (int) : code de version de KernelSU actuellement installé dans
  l’espace utilisateur (par exemple `10672`).
- `KSU_KERNEL_VER_CODE` (int) : code de version de KernelSU actuellement
  installé dans l’espace du kernel (par exemple `10672`).
- `BOOTMODE` (bool) : toujours `true` dans KernelSU.
- `MODPATH` (path) : chemin où les fichiers de votre module doivent être
  installés.
- `TMPDIR` (path) : emplacement où vous pouvez stocker temporairement des
  fichiers.
- `ZIPFILE` (path) : le fichier ZIP d’installation de votre module.
- `ARCH` (string) : architecture du processeur de l’appareil. La valeur est
  `arm`, `arm64`, `x86`, `x64` ou `riscv64`.
- `IS64BIT` (bool) : `true` si `$ARCH` vaut `arm64`, `x64` ou `riscv64`.
- `API` (int) : niveau d’API (version d’Android) de l’appareil (par exemple,
  `23` pour Android 6.0).
- `KSU_UAPI_VER` (int) : version UAPI de l’espace utilisateur de KernelSU (ksud)
  (par exemple, `2`). Cette version est incrémentée en cas de changements
  incompatibles dans le pilote du kernel et peut être utilisée par les modules
  pour vérifier la compatibilité.
- `KSU_RUNTIME_MODE` (string) : mode d’exécution actuel de KernelSU. Les valeurs
  possibles sont `built-in` (aussi appelé mode GKI, compilé dans le kernel),
  `lkm` (chargé comme module de kernel au démarrage) ou `late-load` (chargé
  comme module de kernel après le démarrage).
- `KSU_LATE_LOAD` (int?) : si KernelSU est chargé tardivement après le
  démarrage, cette variable est définie à `1` ; sinon, elle n’est pas définie.
- `KSU_HAS_HOT_INSTALL` (bool) : `true` si l’installateur prend en charge
  l’[installation à chaud](#hot-install).

<!-- warning -->

Dans KernelSU, `MAGISK_VER_CODE` vaut toujours `25200`, et `MAGISK_VER` vaut
toujours `v25.2`. Veuillez ne pas utiliser ces deux variables pour déterminer si
KernelSU est en cours d’exécution.

<!-- /warning -->

#### Fonctions

```txt
ui_print <msg>
    print <msg> to console
    Avoid using 'echo' as it will not display in custom recovery's console

abort <msg>
    print error message <msg> to console and terminate the installation
    Avoid using 'exit' as it will skip the termination cleanup steps

set_perm <target> <owner> <group> <permission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    this function is a shorthand for the following commands:
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    for all files in <directory>, it will call:
       set_perm file owner group filepermission context
    for all directories in <directory> (including itself), it will call:
       set_perm dir owner group dirpermission context
```

### Installation à chaud {#hot-install}

Par défaut, un module nouvellement installé ou mis à jour est placé en attente
dans `/data/adb/modules_update` et ne prend effet qu’après un redémarrage. Si
votre module ne dépend de rien qui ne se produise qu’au démarrage,
`customize.sh` peut demander à KernelSU de l’appliquer immédiatement :

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

La demande est évaluée au moment de l’installation, c’est donc le module qui
décide si un redémarrage est nécessaire, par exemple en ne demandant une
installation à chaud que lorsque la nouvelle version ne modifie pas ses fichiers
`system`.

Une fois l’installateur (y compris `customize.sh` et le `metainstall.sh` d’un
métamodule) terminé avec succès, KernelSU :

1. Remplace `/data/adb/modules/<id>` par la nouvelle version. L’ancien
   répertoire est mis de côté et n’est supprimé qu’au prochain démarrage, afin
   que les processus et les montages utilisant encore l’ancienne version
   continuent de fonctionner jusque-là.
2. Charge le fichier `sepolicy.rule` du module. Les règles ne sont jamais
   qu’ajoutées, de sorte que les règles supprimées par la nouvelle version
   restent actives jusqu’au prochain redémarrage.
3. Exécute `MODULE_HOT_RUN_SCRIPT`, un chemin relatif au répertoire du module,
   de la même manière que les scripts de démarrage : dans l’espace de noms de
   montage global, avec le répertoire du script comme répertoire de travail. Sa
   sortie est affichée dans l’installateur, l’entrée standard est `/dev/null` et
   `SIGPIPE` est ignoré, de sorte que les processus en arrière-plan ne sont pas
   tués lorsque l’installateur se termine. L’installateur l’attend jusqu’à 30
   secondes ; démarrez les services de longue durée en arrière-plan. Si le
   script n’existe pas, il est ignoré.
4. Ne laisse aucun indicateur `update` derrière lui, le gestionnaire ne demande
   donc pas de redémarrage.

Le module reste installé à chaud même si le chargement de `sepolicy.rule` échoue
ou si le script échoue ou expire ; vérifiez la sortie de l’installateur.

Comme pour toute installation, cela active le module même si la version
précédente était désactivée.

Effectif immédiatement : les fichiers du module eux-mêmes, la WebUI, `action.sh`
et les informations de `module.prop`.

Appliqué uniquement au prochain démarrage : les fichiers sous `system` et les
autres répertoires de partition (montés par le métamodule), `system.prop`,
`initrc`, `preinit`, ainsi que les étapes `post-fs-data.sh`, `post-mount.sh`,
`service.sh` et `boot-completed.sh`. Ils **ne sont pas** exécutés lors d’une
installation à chaud, mais continuent de s’exécuter à chaque démarrage comme
d’habitude. Si vous avez besoin de leur effet immédiatement, faites-le dans
`MODULE_HOT_RUN_SCRIPT`, par exemple en démarrant votre service ou en appelant
`resetprop`.

L’ancienne version n’est pas arrêtée à votre place, et `uninstall.sh` n’est pas
exécuté lors des mises à jour. Si votre module exécute un démon,
`MODULE_HOT_RUN_SCRIPT` doit arrêter l’ancienne instance avant de démarrer la
nouvelle.

KernelSU revient à l’application du module au prochain redémarrage et affiche la
raison lorsque :

- Le module en cours d’installation est un métamodule.
- L’appareil est en mode sans échec.
- `MODULE_HOT_RUN_SCRIPT` n’est pas un chemin relatif vers un fichier situé dans
  le module (les liens symboliques pointant hors du module sont rejetés).
- Le répertoire du module ne peut pas être remplacé.

## Scripts de démarrage

Dans KernelSU, les scripts sont divisés en deux types selon leur mode
d’exécution : le mode post-fs-data et le mode service late_start.

- Mode post-fs-data
  - Cette étape est BLOQUANTE. Le processus de démarrage est mis en pause
    jusqu’à la fin de l’exécution ou pendant 10 secondes au maximum.
  - Les scripts s’exécutent avant le montage de tout module. Cela permet au
    développeur d’un module d’ajuster dynamiquement ses modules avant leur
    montage.
  - Cette étape se produit avant le démarrage de Zygote, ce qui signifie en
    pratique avant presque tout le reste d’Android.
  - **AVERTISSEMENT :** l’utilisation de `setprop` provoquera un interblocage du
    processus de démarrage ! Veuillez utiliser
    `resetprop -n <prop_name> <prop_value>` à la place.
  - **N’exécutez des scripts dans ce mode que si c’est nécessaire**.
- Mode service late_start
  - Cette étape est NON BLOQUANTE. Votre script s’exécute en parallèle du reste
    du processus de démarrage.
  - **C’est l’étape recommandée pour exécuter la plupart des scripts**.

Dans KernelSU, les scripts de démarrage sont divisés en deux types selon leur
emplacement de stockage : les scripts généraux et les scripts de module.

- Scripts généraux
  - Placés dans `/data/adb/post-fs-data.d`, `/data/adb/service.d`,
    `/data/adb/post-mount.d` ou `/data/adb/boot-completed.d`.
  - Exécutés uniquement si le script est défini comme exécutable
    (`chmod +x script.sh`).
  - Les scripts de `post-fs-data.d` s’exécutent en mode post-fs-data, et ceux de
    `service.d` en mode service late_start.
  - Les modules ne doivent **PAS** ajouter de scripts généraux lors de
    l’installation.
- Scripts de module
  - Placés dans le dossier propre au module.
  - Exécutés uniquement si le module est activé.
  - `post-fs-data.sh` s’exécute en mode post-fs-data, `service.sh` en mode
    service late_start, `boot-completed.sh` à la fin du démarrage,
    `post-mount.sh` une fois OverlayFS monté.

Tous les scripts de démarrage s’exécuteront dans le shell `ash` de BusyBox de
KernelSU avec le mode autonome activé.

### Explication du processus de démarrage

Voici le processus de démarrage pertinent pour Android (certaines parties sont
omises), qui inclut le fonctionnement de KernelSU (avec des astérisques en début
de ligne) et peut vous aider à mieux comprendre le rôle de ces scripts de module
:

```txt
0. Bootloader (rien à l’écran)
charger boot.img patché
charger le kernel :
    - mode GKI : kernel GKI avec KernelSU intégré
    - mode LKM : kernel d’origine
...

1. le kernel exécute init (logo OEM à l’écran) :
    - mode GKI : init d’origine
    - mode LKM : exécuter ksuinit, insmod kernelsu.ko, exécuter init d’origine
monter /dev, /dev/pts, /proc, /sys, etc.
  *preinit : avant le chargement de la stratégie SELinux, le kernel exécute le preinit.conf des modules
property-init -&gt; lire les propriétés par défaut
lire init.rc
  *injection initrc : le hook du kernel ajoute le RC principal de KernelSU et le modules.rc des modules à init.rc
...
early-init -&gt; init -&gt; late_init
early-fs
   démarrer vold
fs
  monter /vendor, /system, /persist, etc.
post-fs-data
  *vérification du mode sans échec
  *exécuter les scripts généraux de post-fs-data.d/
  *charger sepolicy.rule
  *exécuter le post-fs-data.sh du métamodule (s’il existe)
  *exécuter les scripts post-fs-data.sh des modules
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pré)charger system.prop (équivalent à resetprop -n)
  *exécuter metamount.sh du métamodule (monte tous les modules)
  *exécuter les scripts généraux de post-mount.d/
  *exécuter le post-mount.sh du métamodule (s’il existe)
  *exécuter les scripts post-mount.sh des modules
zygote-start
load_all_props_action
  *exécuter resetprop (définit réellement les propriétés pour resetprop avec l’option -n)
... -&gt; boot
  class_start core
    start-service logd, console, vold, etc.
  class_start main
    start-service adb, netd (iptables), zygote, etc.

2. init kernel2user (animation de la ROM à l’écran, démarrée par le service bootanim)
*exécuter les scripts généraux de service.d/
*exécuter le service.sh du métamodule (s’il existe)
*exécuter les scripts service.sh des modules
*définir les propriétés pour resetprop sans l’option -p
  **(Zygisk) raccorder zygote (démarrer zygiskd)
  **(Zygisk) monter zygisksu/module.prop
démarrer les applications système (autostart)
...
démarrage terminé (diffuser l’événement ACTION_BOOT_COMPLETED)
*exécuter les scripts généraux de boot-completed.d/
*exécuter le boot-completed.sh du métamodule (s’il existe)
*exécuter les scripts boot-completed.sh des modules

3. Utilisable par l’utilisateur (écran de verrouillage)
saisir le mot de passe pour déchiffrer /data/data
*définir réellement les propriétés pour resetprop avec l’option -p
démarrer les applications utilisateur (autostart)
```

Si vous vous intéressez au langage Android Init, il est recommandé de lire sa
[documentation](https://android.googlesource.com/platform/system/core/+/master/init/README.md).

## Redémarrage logiciel {#soft-reboot}

KernelSU prend en charge un redémarrage logiciel émulé (`ksud soft-reboot`, ou
**Redémarrage logiciel** dans le gestionnaire) qui redémarre l’espace
utilisateur Android et réexécute les étapes de démarrage de l’espace utilisateur
sans redémarrer le kernel. Cela applique les installations, mises à jour,
suppressions et changements d’activation/désactivation de modules en attente, y
compris en [mode chargement tardif](#late-load-mode) où un redémarrage complet
déchargerait le module de kernel.

```txt
ksud soft-reboot :
  1. Réinitialiser sys.boot_completed à 0
  2. Exécuter l’étape emulated-soft-reboot (bloquante, jusqu’à 5 s)
  3. Arrêter les services de l’espace utilisateur Android (stop) et attendre leur fin
  4. Exécuter l’étape post-fs-data (mises à jour/suppressions de modules, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Démarrer les services de l’espace utilisateur Android (start)
  6. Exécuter l’étape service (non bloquante)
  7. Attendre sys.boot_completed et exécuter l’étape boot-completed (non bloquante)
```

Comme init n’est pas redémarré, l’injection `preinit` et `initrc` ne s’exécute
pas à nouveau lors d’un redémarrage logiciel (leurs modifications prennent effet
au prochain redémarrage complet), et les instructions `sepolicy.rule`
précédemment chargées restent actives dans le kernel pendant que de nouvelles
règles sont ajoutées.

### emulated-soft-reboot.sh

Les modules peuvent fournir un script `emulated-soft-reboot.sh` pour effectuer
un nettoyage (par exemple, arrêter des démons ou libérer des ressources) avant
que les services de l’espace utilisateur ne soient arrêtés et que `post-fs-data`
ne s’exécute à nouveau. Des scripts généraux exécutables peuvent également être
placés dans `/data/adb/emulated-soft-reboot.d/`.

Les scripts s’exécutent dans l’espace de noms de montage global sous le shell
`ash` de BusyBox en mode autonome avec les variables d’environnement standard
des scripts de module, dans l’ordre d’étape habituel : `emulated-soft-reboot.d/`
-> métamodule -> modules ordinaires activés. Tous les scripts de cette étape
partagent un délai d’expiration de 5 secondes ; une fois celui-ci expiré, `ksud`
cesse d’attendre sans tuer les scripts encore en cours d’exécution.

## Mode chargement tardif {#late-load-mode}

En plus du flux de démarrage standard décrit ci-dessus, KernelSU prend en charge
un **mode chargement tardif** pour les scénarios LKM (module de kernel
chargeable). Dans ce mode, le module de kernel KernelSU est chargé **après le
démarrage complet du système**, et non pendant le processus init.

### Quand le chargement tardif se produit-il ?

Le chargement tardif est déclenché par l’exécution de la commande
`ksud late-load`. Cette commande :

1. Détecte la version KMI actuelle et charge le `kernelsu.ko` correspondant
   depuis les ressources intégrées.
2. Effectue l’initialisation du module (règles SELinux, liste d’autorisation,
   fonctionnalités, etc.) qui se produirait normalement pendant le démarrage.

Comme le système est déjà entièrement en cours d’exécution, certains mécanismes
de démarrage sont indisponibles ou inutiles.

### Différences par rapport au démarrage standard

| Comportement                                               | Démarrage standard |      Mode chargement tardif       |
| ---------------------------------------------------------- | :----------------: | :-------------------------------: |
| Module de kernel chargé par init (PID 1)                   |        Oui         |  Non (chargé après le démarrage)  |
| Injection initrc (fichiers `.rc` des modules vers init.rc) |        Oui         |           Indisponible            |
| preinit (fichier `preinit/preinit.conf` du module)         |        Oui         |           Indisponible            |
| Hooks kprobe pour ksud (execve/read/fstat/input)           |        Oui         |              Ignoré               |
| Détection du mode sans échec (touche de volume)            |        Oui         |        Toujours désactivée        |
| Capture du journal de démarrage (logcat/dmesg)             |        Oui         |              Ignoré               |
| Vérification de la coexistence avec Magisk                 |        Oui         |              Ignoré               |
| Événement `post-fs-data` signalé au kernel                 |        Oui         |              Ignoré               |
| Événement `boot-completed` signalé au kernel               |        Oui         |  Défini directement pendant init  |
| Scripts `post-fs-data.sh` / `post-fs-data.d/`              |        Oui         | Remplacés par l’étape `late-load` |
| Chargement de `system.prop`                                |        Oui         |                Oui                |
| Montage OverlayFS (métamodule)                             |        Oui         |                Oui                |
| Scripts `post-mount.sh` / `post-mount.d/`                  |        Oui         |                Oui                |
| Scripts `service.sh` / `service.d/`                        |        Oui         |                Oui                |
| Scripts `boot-completed.sh` / `boot-completed.d/`          |        Oui         |                Oui                |
| Variable d’environnement `KSU_LATE_LOAD`                   |    Non définie     |           Définie à `1`           |
| Indicateur d’informations du kernel `0x4`                  |    Non définie     |              Défini               |

### Ordre d’exécution des scripts

En mode chargement tardif, l’ordre d’exécution des scripts est le suivant :

```txt
ksud late-load :
  1. Charger kernelsu.ko (s’il n’est pas déjà chargé)
  2. Extraire les binaires, gérer les mises à jour de modules, charger les règles SELinux, initialiser les fonctionnalités
  3. Exécuter late-load.d/ et les scripts late-load des modules (bloquant)
  4. Charger system.prop (resetprop -n)
  5. Exécuter le script de montage du métamodule (OverlayFS)
  6. Exécuter post-mount.d/ et post-mount.sh des modules (bloquant)
  7. Exécuter service.d/ et service.sh des modules (non bloquant)
  8. Exécuter boot-completed.d/ et boot-completed.sh des modules (non bloquant)
```

### Scripts spécifiques au chargement tardif

Les modules peuvent fournir un script `late-load.sh` qui s’exécute
**uniquement** en mode chargement tardif, en remplacement de `post-fs-data.sh`.
Ce script s’exécute avant le montage OverlayFS, de manière similaire à
`post-fs-data.sh` dans le flux standard.

De plus, des scripts généraux peuvent être placés dans `/data/adb/late-load.d/`
pour s’exécuter pendant cette étape.

### Détecter le mode chargement tardif dans les scripts

Les modules peuvent détecter le mode chargement tardif en vérifiant la variable
d’environnement `KSU_LATE_LOAD` :

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

Cela permet aux modules d’adapter leur comportement en conséquence, par exemple
en ignorant les opérations nécessaires uniquement au début du démarrage.
