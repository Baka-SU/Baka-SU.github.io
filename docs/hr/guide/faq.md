---
description: "Rješavanje pogrešaka pri izgradnji povezanih s MODULE_DEVICE_TABLE te problema s BakaSU modulima koji prestaju raditi zbog nekompatibilnih verzija kernela i upravljačkog programa."
sidebar: { "label": "Česta pitanja", "order": 30, "group": "Početak rada" }
---

# FAQ

## Pogreška pri prevođenju pri pozivu makroa `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

Do pogreške dolazi jer je `input handler` **u izvornom kodu jezgre** oštećen,
što onemogućuje normalnu provjeru tipova parametara i sintaksno raščlanjivanje
tijekom poziva makroa.

Molimo dodajte odgovarajuće pozive u izvorni kod jezgre u skladu s
[dokumentom](manual-integrate.md#input-hooks)

## Modul ne radi {#MODULE-NOT-WORKING}

<!-- info title -->

Bilješke

Ovaj se dio odnosi samo na module koji zahtijevaju izmjene u `sepolicy`-ju.
Primjerice, moduli poput LSPoseda ili ZygiskNexta susrest će se s ovim
problemom.

<!-- /info -->

Počevši od BakaSU commita
[`436d333`](https://github.com/BakaSU/BakaSU/commit/436d333), a uslijed
refaktoriranja dijela `sepolicy` (prema uzoru na izvorni KernelSU), moduli možda
neće raditi **ako su kernel ili upravljačka aplikacija (manager) verzije niže od
34634, odnosno ako pripadaju verziji starijoj od ovog commita**.

Molimo <mark>nadogradite **i** jezgru **i** upravitelj na verziju 34634 ili
noviju</mark> kako biste riješili problem.
