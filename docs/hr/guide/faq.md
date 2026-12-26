---
description: "Rješavanje pogrešaka pri izgradnji povezanih s MODULE_DEVICE_TABLE te problema s BakaSU modulima koji prestaju raditi zbog nekompatibilnih verzija kernela i upravljačkog programa."
sidebar: { "label": "Česta pitanja", "order": 30, "group": "Početak rada" }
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

Molimo <mark>nadogradite **i** jezgru **i** upravitelj na verziju 34634 ili
noviju</mark> kako biste riješili problem.
