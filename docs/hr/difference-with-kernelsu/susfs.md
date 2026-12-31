---
sidebar: { group: "Razlike u odnosu na KernelSU", order: 11 }
description: Saznajte kako BakaSU integrira SUSFS i kakvu podršku vaša jezgra mora imati prije korištenja SUSFS postavki u upravitelju.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) je neobavezan skup zakrpa za
Linux jezgru namijenjen KernelSU-u. Mijenja način na koji Android aplikacije
vide dijelove datotečnog sustava, uključujući putanje datoteka, podatke o
montiranim particijama i metapodatke datoteka.

## Što dodaje BakaSU {#integration}

BakaSU integrira SUSFS u upravljački program (driver), upravitelj i pozadinski
proces korisničkog prostora. Na podržanoj jezgri SUSFS-om možete upravljati sa
zasebne stranice u **BakaSU Manageru**. Pozadinski proces (`ksud`) primjenjuje
vaše postavke na jezgru.

O jezgri ovisi koje su značajke dostupne. Dva uređaja s istom verzijom BakaSU
Managera mogu podržavati različite mogućnosti ako su njihove jezgre izgrađene na
različit način.

## Zahtjevi jezgre {#requirements}

**Sama instalacija ili ažuriranje BakaSU Managera ne dodaje SUSFS vašoj
jezgri.** Ako koristite unaprijed izgrađenu jezgru, provjerite navode izdanja uz
nju za izričitu podršku za SUSFS. Izgradnja koja podržava BakaSU ne mora nužno
uključivati SUSFS.

Za održavatelje jezgri, BakaSU nudi **SUSFS Inline Hook** (`CONFIG_KSU_SUSFS`)
kao alternativu preusmjeravanju sistemskih poziva putem Tracepointa i ručnim
kukama. Ova tri načina međusobno se isključuju. SUSFS način također zahtijeva
odgovarajuće zakrpe na strani jezgre. Pogledajte [odjeljak o SUSFS-u u vodiču za
izgradnju](/guide/build/#susfs) za kompatibilnost jezgre i upute za izgradnju.

<!-- warning title -->

Kerneli koji nisu GKI

Izvorni (upstream) SUSFS više ne podržava jezgre koje nisu GKI. To što BakaSU
pruža podršku za starije jezgre ne znači da je SUSFS dostupan na tim jezgrama.

<!-- /warning -->
