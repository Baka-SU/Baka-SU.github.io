---
sidebar: { group: "Différences avec KernelSU", order: 11 }
description: Découvrir comment BakaSU intègre SUSFS et de quelles capacités le noyau doit être doté pour pouvoir utiliser les paramètres SUSFS du gestionnaire.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) est un ensemble facultatif de
correctifs du noyau Linux pour KernelSU. Il modifie la façon dont les
applications Android perçoivent certaines parties du système de fichiers,
notamment les chemins d'accès, les informations de montage et les métadonnées
des fichiers.

## Ce que BakaSU ajoute {#integration}

BakaSU intègre SUSFS au sein du pilote, du gestionnaire et du démon de gestion
de l'espace utilisateur (userspace). Avec un noyau compatible, SUSFS peut être
géré depuis une page dédiée dans le **gestionnaire BakaSU**. Les paramètres sont
appliqués au noyau par le démon (`ksud`).

Le noyau détermine quelles fonctionnalités sont disponibles. Deux appareils
utilisant la même version du gestionnaire BakaSU peuvent prendre en charge des
options différentes si leurs noyaux ont été compilés de façon différente.

## Prérequis du noyau {#requirements}

**L'installation ou la mise à jour du seul gestionnaire BakaSU n'ajoute pas
SUSFS au noyau.** En cas d'utilisation d'un noyau précompilé, vérifier dans ses
notes de version que SUSFS est explicitement pris en charge. Une version de
noyau compatible avec BakaSU n'inclut pas obligatoirement SUSFS.

Pour les mainteneurs de noyaux, BakaSU fournit **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) comme alternative aux redirections d'appels système
Tracepoint et aux hooks manuels, ces trois modes étant mutuellement exclusifs.
Le mode SUSFS nécessite également que les correctifs correspondants soient
intégrés au noyau. Consulter la [section SUSFS du guide de
compilation](/guide/build/#susfs) pour la compatibilité des noyaux et les
instructions de compilation.

<!-- warning title -->

Noyaux non-GKI

La version originelle de SUSFS ne prend plus en charge les noyaux non-GKI. La
prise en charge par BakaSU d'anciennes versions de noyau n'implique pas pour
autant une disponibilité de SUSFS pour ces versions.

<!-- /warning -->
