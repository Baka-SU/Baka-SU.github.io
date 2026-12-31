---
description: "Risolvi gli errori di compilazione di MODULE_DEVICE_TABLE e i moduli BakaSU che smettono di funzionare a causa di versioni incompatibili del kernel e del manager."
sidebar: { "label": "FAQ", "order": 30, "group": "Per iniziare" }
---

# FAQ

## Errore di compilazione quando si richiama la macro `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

L'errore si verifica perché l'`input handler` **nel codice sorgente del kernel**
è corrotto, il che impedisce che la verifica del tipo di parametro e l'analisi
sintattica vengano eseguite normalmente durante il richiamo della macro.

Aggiungi le chiamate corrispondenti al codice sorgente del kernel secondo [il
documento](manual-integrate.md#input-hooks)

## Il modulo non funziona {#MODULE-NOT-WORKING}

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

Per risolvere il problema, <mark>aggiorna **sia** il kernel sia il manager alla
versione 34634 o successiva</mark>.
