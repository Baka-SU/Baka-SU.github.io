---
sidebar: { group: "Différences avec KernelSU", order: 8 }
description: Compare BakaSU et KernelSU, du point de vue de la prise en charge du gestionnaire, de la compatibilité du noyau, de l'architectures, de SUSFS, et de Wear OS.
---

# Aperçu

## Similitudes {#common}

- BakaSU est basé sur [KernelSU](https://github.com/tiann/KernelSU) et suit les
  mises à jour de ses versions.
- BakaSU vise à reproduire le comportement de KernelSU sur toutes les versions
  de noyau, notamment la manière dont il copie la base de données des politiques
  SELinux.
- BakaSU maintient l'interface de programmation entre le noyau et l'espace
  utilisateur (UAPI) stable et identique à celle de KernelSU.

## Différences {#difference}

BakaSU ajoute à KernelSU les fonctionnalités suivantes :

- **[Gestionnaires multiples](/difference-with-kernelsu/manager-management/)** :
  Par défaut, il est possible d'utiliser en parallèle le gestionnaire BakaSU, le
  gestionnaire KernelSU officiel ou le gestionnaire KOWSU sans désinstaller
  aucune de ces applications.
- **Signatures de gestionnaires configurables** : Lorsque la fonctionnalité de
  gestionnaires multiples est activée, il est possible d'enregistrer une
  signature supplémentaire de gestionnaire approuvé dans le gestionnaire BakaSU.
  Ce paramètre persiste après les redémarrages.
- **Compatibilité avec des noyaux plus anciens** : BakaSU prend en charge les
  noyaux Linux de la version 3.4 jusqu'à la dernière version officielle. Sur les
  appareils les plus anciens, il est nécessaire d'[intégrer BakaSU et compiler
  le noyau soi-même](/guide/build/).
- **Multiples architectures** : BakaSU fonctionne sur les architectures ARM32,
  ARM64, x86-64, et RISC-V 64 bits. Chaque mode de hook a ses propres [prérequis
  de noyau et d'architecture](/guide/build/#tracepoint-syscall-redirect).
- **[Prise en charge de SUSFS intégrée](/difference-with-kernelsu/susfs/)** : Le
  gestionnaire BakaSU fournit une page de paramètres spécifiques pour les noyaux
  intégrant une prise en charge de SUSFS. Ces paramètres sont appliqués par le
  démon `ksud`.
- **Interface du gestionnaire et prise en charge de Wear OS** : Le gestionnaire
  BakaSU utilise le design Material 3 Expressive de Google et dispose d'une
  interface dédiée pour Wear OS. Sur les montres compatibles, le mode LKM peut
  être utilisé avec des redirections d'appels système tracepoint.
- **Interface utilisateur Web de modules** : BakaSU ajoute les [API Wear
  OS](/difference-with-kernelsu/webui/) pour mises en page pour montres, mise à
  l'échelle des pages et commandes de couronne rotative.
