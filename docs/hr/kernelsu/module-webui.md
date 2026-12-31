---
sidebar: { parent: /kernelsu/module }
description: Izradite web sučelje za KernelSU modul pomoću HTML-a, CSS-a i JavaScripta, koristeći mapu webroot i JavaScript API koji nudi upravitelj.
---

# WebUI modula

Osim izvršavanja početnih skripti i izmjene datoteka sustava, KernelSU moduli
mogu prikazivati korisnička sučelja i izravno komunicirati s korisnicima.

Moduli mogu definirati HTML + CSS + JavaScript stranice koristeći bilo koju web
tehnologiju. KernelSU upravitelj prikazuje te stranice putem WebViewa i nudi
API-je za interakciju sa sustavom, poput izvršavanja shell naredbi.

## Mapa `webroot`

Datoteke web resursa trebaju se nalaziti u podmapu `webroot` korijenske mape
modula, a **MORA** postojati datoteka nazvana `index.html` koja je ulazna
stranica modula. Najjednostavnija struktura modula s web sučeljem izgleda ovako:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Prilikom instalacije modula KernelSU će automatski postaviti dozvole i SELinux
kontekst za tu mapu. Ako ne znate što radite, nemojte sami postavljati dozvole
za tu mapu!

<!-- /warning -->

Ako vaša stranica sadrži CSS i JavaScript, morate ih također smjestiti u tu
mapu.

## JavaScript API

Ako je to samo stranica za prikaz, radit će kao obična web stranica. Međutim,
najvažnije je da KernelSU nudi niz API-ja sustava koji omogućuju implementaciju
funkcija specifičnih za modul.

KernelSU nudi JavaScript biblioteku koja je objavljena na
[npm](https://www.npmjs.com/package/kernelsu) i može se koristiti u JavaScript
kodu vaših web stranica.

Na primjer, možete izvršiti shell naredbu za dohvaćanje određene konfiguracije
ili promjenu svojstva:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

Također možete prikazati stranicu preko cijelog zaslona ili prikazati toast
poruku.

[Dokumentacija API-ja](https://www.npmjs.com/package/kernelsu)

Ako smatrate da postojeći API ne zadovoljava vaše potrebe ili ga je nezgodno
koristiti, rado nam pošaljite prijedloge
[ovdje](https://github.com/tiann/KernelSU/issues)!

## Nekoliko savjeta

1. Možete kao i obično koristiti `localStorage` za pohranu podataka, ali imajte
   na umu da će podaci biti izgubljeni ako se aplikacija upravitelja
   deinstalira. Ako trebate trajnu pohranu, podatke ćete morati ručno spremati u
   određenu mapu.
2. Za jednostavne stranice preporučujemo korištenje
   [parceljs](https://parceljs.org/) za pakiranje. Ne zahtijeva početno
   podešavanje i iznimno je jednostavan za korištenje. Međutim, ako ste
   stručnjak za front-end ili imate vlastite sklonosti, slobodno koristite alat
   po vlastitom izboru!
