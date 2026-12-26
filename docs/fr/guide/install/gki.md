---
description: "Installer BakaSU sur un appareil GKI en patchant l'image de démarrage appropriée à l'aide du gestionnaire BakaSU ou de l'outil de patch en ligne, puis en flashant cette image patchée dans la partition correspondante."
sidebar:
  { "label": "Appareils GKI génériques", "order": 0, "group": "Introduction", "parent": "/guide/install" }
---

# Generic GKI Devices

This page covers the BakaSU installation process for generic GKI devices.

Before starting, identify the device kernel version and KMI, then read the
[general installation guide](/guide/install).

## LKM Installation {#lkm}

After installing BakaSU Manager, tap `Not Installed` to open the installation
screen, then select **LKM patching/installation**.

Select the `boot`, `init_boot`, or `vendor_boot` image matching the installed
firmware. The Manager selects the LKM file from the system KMI, patches the
image, and writes `KernelSU_patched_*.img` to the download directory.

<!-- info title -->

::: info Tips Devices that require `vendor_boot` patching are quite rare, so
normally only the `init_boot` file needs to be patched. :::

Flash the patched image to its corresponding partition, reboot, and open the
Manager again to confirm the installation status.

<!-- /info -->

::: info Tip We also provide an online tool for patching `init_boot`, `boot`, or
`vendor_boot`. :::

<!-- info title -->

::: warning The image and target partition must match. Back up important data
and prepare stock images and recovery tools before flashing. :::

Nous proposons également un outil en ligne permettant de patcher les fichiers
`init_boot`, `boot` ou `vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Le fichier image doit correspondre à la partition cible. Sauvegarder les données
importantes et s'assurer de disposer des images d'origine ainsi que des outils
de restauration avant de procéder au flashage.

<!-- /warning -->

## GKI Installation {#built-in}

See the [Google
documentation](https://source.android.com/docs/setup/build/building-kernels) and
the [BakaSU build guide](/guide/build/#introduction) for details.
