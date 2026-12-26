---
description: "Comparer l'installation de type LKM avec des versions de noyau personnalisées pour les appareils OPPO, et découvrir pourquoi les modifications apportées par OPPO au système de fichiers F2FS rendent impossible l'utilisation d'images GKI génériques."
sidebar:
  { "label": "Appareils OPPO", "order": 20, "group": "Introduction", "parent": "/guide/install" }
---

# OPPO Devices

This page covers the BakaSU installation process for OPPO devices.

<!-- warning -->

Back up important data and prepare the stock images matching your current system
version before flashing.

<!-- /warning -->

## LKM Installation

LKM installation is identical to that on a standard GKI device. See [LKM
installation for generic GKI devices](/guide/install/gki/#lkm).

## GKI Installation

Due to OPPO's modifications to `f2fs`, generic GKI images cannot be used. You
need to compile a kernel yourself from OPPO's open-source code. See the [GKI
device kernel build guide](/guide/install/gki/#built-in).

The following projects also use `GitHub Actions` to quickly build kernel images
with `BakaSU`.

<!-- devices: oppo_kernel_action_build.json -->
