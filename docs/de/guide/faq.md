---
description: "Behebe Build-Fehler rund um MODULE_DEVICE_TABLE und BakaSU-Module, die aufgrund inkompatibler Kernel- und Manager-Versionen nicht mehr funktionieren."
sidebar: { "label": "FAQ", "order": 30, "group": "Erste Schritte" }
---

# FAQ

## Kompilierungsfehler beim Aufrufen des Makros `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

Der Fehler tritt auf, weil der `input handler` **im Kernel-Quellcode**
beschädigt ist, wodurch die Typprüfung der Parameter und das Syntax-Parsing beim
Aufruf des Makros nicht normal ausgeführt werden können.

Bitte füge die entsprechenden Aufrufe gemäß [dem
Dokument](manual-integrate.md#input-hooks) im Kernel-Quellcode hinzu

## Modul funktioniert nicht {#MODULE-NOT-WORKING}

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

Bitte <mark>aktualisiere **sowohl** den Kernel als auch den Manager auf Version
34634 oder höher</mark>, um das Problem zu beheben.
