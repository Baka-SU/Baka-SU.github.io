---
sidebar: { "label": "Compilation d'un noyau pour BakaSU", "order": 10, "group": "Introduction", "collapsed": true }
description: Comment intégrer BakaSU à votre noyau.
---

# Intégration de BakaSU à un noyau {#introduction}

<!-- info -->

Cette documentation est une adaptation de la [documentation officielle de
KernelSU](https://kernelsu.org).

<!-- /info -->

BakaSU peut être intégré à des noyaux GKI et non-GKI. Il est actuellement
compatible avec tous les noyaux depuis la <mark>**version 3.4**</mark> et
pourrait théoriquement prendre en charge des versions plus anciennes.

En raison de la **fragmentation** des noyaux non-GKI, il n'existe pas de méthode
universelle pour les compiler. Par conséquent, nous ne sommes pas en mesure de
fournir un fichier boot.img non-GKI. Il est toutefois possible de compiler le
noyau en y intégrant soi-même BakaSU.

Pour commencer, il faut être en capacité de compiler un noyau bootable depuis
son code source. Si le noyau n'est pas en open source, il sera difficile
d'exécuter BakaSU sur l'appareil ciblé.

Si la compilation d'un noyau bootable est possible, l'ajout de BakaSU à ce noyau
s'effectue en suivant les étapes de ce guide.

## Compilation d'un premier noyau {#build-first-kernel}

<!-- warning -->

Cette section ne s'applique qu'aux appareils compatibles avec un noyau GKI.

<!-- /warning -->

### Synchronisation du code source du noyau {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

Le fichier `<kernel_manifest.xml>` est un manifeste qui identifie de manière
unique une version compilée (build), ce qui permet de rendre cette compilation
reproductible. Pour ce faire, télécharger le fichier manifeste depuis [les
versions publique de
GKI](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Démarrage de la compilation {#start-building}

Commencer par lire [Compilation de
noyaux](https://source.android.com/docs/setup/build/building-kernels).

Par exemple, pour compiler une image d'un noyau`aarch64` :

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Ne pas oublier d'ajouter le flag `LTO=thin` sinon la compilation pourrait
échouer si l'ordinateur sur lequel elle est lancée dispose de moins de 24 Go de
mémoire.</mark>

<!-- tip -->

À partir d'Android 13, le noyau est compilé avec `bazel` :

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Compilation d'un noyau intégrant BakaSU {#build-kernel-with-bakasu}

Commencer par ajouter BakaSU à l'arborescence des sources du noyau à compiler :

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Choisir **un** des modes d'interception (hook) suivants pour intégrer BakaSU au
noyau à compiler :

<!-- danger -->

Les trois modes d'interception (hook) sont mutuellement exclusifs. N'en activer
qu'un seul.

<!-- /danger -->

### Modes d'interception (hook) {#hook-mode}

#### Redirection d'appels système Tracepoint {#tracepoint-syscall-redirect}

C'est le mode d'interception par défaut de BakaSU. La modification a été
introduite dans KernelSU le [22 mars
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
et est utilisée par défaut depuis la
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). Il s'appuie sur
des points de trace (tracepoints) GKI pour rediriger les appels système, ce qui
évite d'avoir à insérer manuellement des hooks dans les sources du noyau.

La compatibilité de ce mode n'est garantie qu'avec les **noyaux GKI 2.0
exécutant Linux 5.10 ou plus récent** sur architecture `arm64-v8a` ou `x86_64`.
La version du noyau seule ne suffit pas. Pour les noyaux non-GKI, GKI 1.0 ou ARM
32 bits, utiliser plutôt les hooks manuels décrits ci-dessous.

Activer ces options dans le fichier `defconfig` :

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Hooks manuels {#manual-hook}

Activer ces options dans le fichier `defconfig` :

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Puis ajouter les [hooks de BakaSU](manual-integrate.md) au noyau et le compiler
à nouveau.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS n’est **plus compatible** avec les noyaux non-GKI. Pout utiliser SUSFS
avec un noyau non-GKI, il est nécessaire de rétroporter manuellement tous les
correctifs depuis la branche `gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

La portion SUSFS du code du noyau de BakaSU est **synchronisée depuis le dépôt
de SUSFS**. En cas d'erreurs de compilation ou de problèmes de démarrage,
consulter D'ABORD le journal des mises à jour du dépôt de SUSFS.

En cas de certitude que le code noyau SUSFS de BakaSU n'a pas été mis à jour,
signaler le problème aux mainteneurs du projet BakaSU.

<!-- /danger -->

Activer ces options dans le fichier `defconfig` :

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Ensuite, dans le [dépôt de SUSFS](https://gitlab.com/simonpunk/susfs4ksu),
sélectionner la branche correspondant à la version du noyau à compiler et
appliquer les **correctifs du noyau** selon les instructions. Une fois les
modifications apportées, recompiler le noyau.
