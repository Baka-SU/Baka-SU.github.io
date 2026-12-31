---
description: "Comparer l'installation de type LKM avec des versions de noyau personnalisées pour les appareils OPPO, et découvrir pourquoi les modifications apportées par OPPO au système de fichiers F2FS rendent impossible l'utilisation d'images GKI génériques."
sidebar:
  { "label": "Appareils OPPO", "order": 20, "group": "Introduction", "parent": "/guide/install" }
---

# Appareils OPPO

Cette page présente le processus d’installation de BakaSU pour les appareils
OPPO.

<!-- warning -->

Sauvegardez vos données importantes et préparez les images d’usine correspondant
à votre version actuelle du système avant de flasher.

<!-- /warning -->

## Installation LKM

L’installation LKM est identique à celle d’un appareil GKI standard. Consultez
[Installation LKM pour les appareils GKI génériques](/guide/install/gki/#lkm).

## Installation GKI

En raison des modifications apportées par OPPO à `f2fs`, les images GKI
génériques ne peuvent pas être utilisées. Vous devez compiler vous-même un
kernel à partir du code open source d’OPPO. Consultez le [guide de compilation
du kernel pour appareils GKI](/guide/install/gki/#built-in).

Les projets suivants utilisent également `GitHub Actions` pour compiler
rapidement des images de kernel avec `BakaSU`.

<!-- devices: oppo_kernel_action_build.json -->
