---
description: "Installer BakaSU sur un appareil GKI en patchant l'image de démarrage appropriée à l'aide du gestionnaire BakaSU ou de l'outil de patch en ligne, puis en flashant cette image patchée dans la partition correspondante."
sidebar:
  { "label": "Appareils GKI génériques", "order": 0, "group": "Introduction", "parent": "/guide/install" }
---

# Appareils GKI génériques

Cette page présente le processus d’installation de BakaSU pour les appareils GKI
génériques.

Avant de commencer, identifiez la version du kernel de l’appareil et la KMI,
puis lisez le [guide d’installation général](/guide/install).

## Installation LKM {#lkm}

Après avoir installé BakaSU Manager, appuyez sur `Not Installed` pour ouvrir
l’écran d’installation, puis sélectionnez **Patchage/installation LKM**.

Sélectionnez l’image `boot`, `init_boot` ou `vendor_boot` correspondant au
micrologiciel installé. Le gestionnaire sélectionne le fichier LKM à partir de
la KMI du système, patche l’image et écrit `KernelSU_patched_*.img` dans le
répertoire de téléchargement.

<!-- info title -->

::: info Tips Devices that require `vendor_boot` patching are quite rare, so
normally only the `init_boot` file needs to be patched. :::

Flash the patched image to its corresponding partition, reboot, and open the
Manager again to confirm the installation status.

<!-- /info -->

::: info Tip We also provide an online tool for patching `init_boot`, `boot`, or
`vendor_boot`. :::

<!-- info title -->

Astuce

Nous proposons également un outil en ligne permettant de patcher les fichiers
`init_boot`, `boot` ou `vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Le fichier image doit correspondre à la partition cible. Sauvegarder les données
importantes et s'assurer de disposer des images d'origine ainsi que des outils
de restauration avant de procéder au flashage.

<!-- /warning -->

## Installation GKI {#built-in}

Consultez la [documentation
Google](https://source.android.com/docs/setup/build/building-kernels) et le
[guide de compilation BakaSU](/guide/build/#introduction) pour plus de détails.
