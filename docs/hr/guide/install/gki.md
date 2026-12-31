---
description: "Instalirajte BakaSU na GKI uređaj zakrpavanjem ispravne boot slike pomoću BakaSU Managera ili mrežnog zakrpavatelja, a zatim je fleširajte u odgovarajuću particiju."
sidebar:
  { "label": "Generički GKI uređaji", "order": 0, "group": "Početak rada", "parent": "/guide/install" }
---

# Generički GKI uređaji

Ova stranica objašnjava postupak instalacije BakaSU-a na generičke GKI uređaje.

Prije početka utvrdite verziju jezgre uređaja i KMI, a zatim pročitajte [opći
vodič za instalaciju](/guide/install).

## LKM instalacija {#lkm}

Nakon instalacije BakaSU Managera dodirnite `Not Installed` da biste otvorili
zaslon za instalaciju, a zatim odaberite **LKM zakrpavanje/instalaciju**.

Odaberite sliku `boot`, `init_boot` ili `vendor_boot` koja odgovara instaliranom
firmwareu. Upravitelj odabire LKM datoteku na temelju KMI-ja sustava, zakrpava
sliku i zapisuje `KernelSU_patched_*.img` u mapu za preuzimanje.

<!-- info title -->

::: info Tips Devices that require `vendor_boot` patching are quite rare, so
normally only the `init_boot` file needs to be patched. :::

Flash the patched image to its corresponding partition, reboot, and open the
Manager again to confirm the installation status.

<!-- /info -->

::: info Tip We also provide an online tool for patching `init_boot`, `boot`, or
`vendor_boot`. :::

<!-- info title -->

Savjet

Također nudimo mrežni alat za patchanje datoteka `init_boot`, `boot` ili
`vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Image i ciljna particija moraju se podudarati. Prije postupka zapisivanja
(flashinga) izradite sigurnosnu kopiju važnih podataka te pripremite izvorni
image i alate za oporavak.

<!-- /warning -->

## GKI instalacija {#built-in}

Pojedinosti potražite u [Googleovoj
dokumentaciji](https://source.android.com/docs/setup/build/building-kernels) i
[BakaSU vodiču za izgradnju](/guide/build/#introduction).
