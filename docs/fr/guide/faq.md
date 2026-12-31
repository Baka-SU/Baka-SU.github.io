---
description: "Résolution des erreurs de compilation de MODULE_DEVICE_TABLE et des problèmes affectant les modules BakaSU qui cessent de fonctionner en raison d'incompatibilités entre les versions du noyau et du gestionnaire."
sidebar: { "label": "FAQ", "order": 30, "group": "Introduction" }
---

# FAQ

## Erreur de compilation lors de l'appel de la macro `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

Cette erreur est due à une corruption du
`gestionnaire d'entrées (input handler)` **dans le code source du noyau**,
empêchant la vérification des types de paramètres et l'analyse syntaxique de se
dérouler correctement à l'appel de la macro.

Ajouter au code source du noyau les appels correspondants, conformément à la
[documentation](manual-integrate.md#input-hooks).

## Modules qui ne fonctionnent pas {#MODULE-NOT-WORKING}

<!-- info title -->

Remarques

Cette section ne concerne que les modules nécessitant des modifications de la
politique SELinux (sepolicy). Des modules comme LSPosed ou ZygiskNext
rencontreront par exemple ce problème.

<!-- /info -->

Depuis le commit [`436d333`](https://github.com/BakaSU/BakaSU/commit/436d333) de
BakaSU, en raison de la refonte du code de la gestion de sepolicy reprise du
projet KernelSU d'origine, certains modules peuvent cesser de fonctionner **dès
lors que le noyau ou le gestionnaire est d'une version antérieure à la version
34634 ou d'une version précédant ce commit**.

Mettre à jour **à la fois** le noyau ET le gestionnaire vers la version 34634 ou
une version ultérieure<mark> afin de résoudre le problème.
