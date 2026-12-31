---
description: "Los buildfouten met MODULE_DEVICE_TABLE op en BakaSU-modules die niet meer werken door incompatibele kernel- en managerversies."
sidebar: { "label": "FAQ", "order": 30, "group": "Aan de slag" }
---

# FAQ

## Compilatiefout bij het aanroepen van de macro `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

De fout ontstaat doordat de `input handler` **in de kernelbroncode** beschadigd
is, waardoor de verificatie van parametertypen en de syntaxisanalyse bij het
aanroepen van de macro niet normaal kunnen worden uitgevoerd.

Voeg de bijbehorende aanroepen toe aan de kernelbroncode volgens [het
document](manual-integrate.md#input-hooks).

## Module werkt niet {#MODULE-NOT-WORKING}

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

Voer <mark>een upgrade van **zowel** de kernel als de manager naar versie 34634
of hoger</mark> uit om het probleem op te lossen.
