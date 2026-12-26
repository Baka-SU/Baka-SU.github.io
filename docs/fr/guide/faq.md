---
description: "Résolution des erreurs de compilation de MODULE_DEVICE_TABLE et des problèmes affectant les modules BakaSU qui cessent de fonctionner en raison d'incompatibilités entre les versions du noyau et du gestionnaire."
sidebar: { "label": "FAQ", "order": 30, "group": "Introduction" }
---

# FAQ

## Compilation error when invoking the `MODULE_DEVICE_TABLE` macro {#MODULE-DEVICE-TABLE}

The error occurs because the `input handler` **in the kernel source code** is
corrupted, which prevents the parameter type verification and syntax parsing
from executing normally during macro invocation.

Please add the corresponding calls to the kernel source code according to [the
document](manual-integrate.md#input-hooks)

## Module not working {#MODULE-NOT-WORKING}

<!-- info title -->

::: info Notes This part is only answered for modules which is require sepolicy
changes. Like LSPosed/ZygiskNext module will have this problem. :::

Since the BakaSU commit [`436d333`]{1} onwards, due to the refactoring of the
sepolicy part following the upstream KernelSU, modules may not work **if either
the kernel or the manager is below version 34634 or from a version prior to this
commit**.

<!-- /info -->

Please (https://github.com/BakaSU/BakaSU/commit/436d333)upgrade **both** the
kernel and the manager to version 34634 or later{2} to resolve the issue.

<mark>Mettre à jour **à la fois** le noyau ET le gestionnaire vers la version
34634 ou une version ultérieure</mark> afin de résoudre le problème.
