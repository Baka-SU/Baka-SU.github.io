---
description: "Odaberite odgovarajući BakaSU Manager APK za svoj uređaj, usporedite metode instalacije LKM i AnyKernel3 te saznajte kako ručno patchati datoteku boot.img."
sidebar: { "label": "Install", "order": 0, "group": "Početak rada", "collapsed": false }
---

# Instalacija BakaSU-a {#install}

<!-- tip -->

Podrazumijevamo da već posjedujete osnovne vještine instaliranja firmvera te
znanje o tome kako uređaj vratiti u funkcionalno stanje ako prestane raditi
(tzv. „unbricking”), stoga ovaj dio dokumentacije neće biti pretjerano detaljan.

<!-- /tip -->

## Preuzmite upravitelj {#Get-manager}

Najnovija verzija upravitelja u izdanju: [![Najnovije
izdanje](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

::: tip Besides,you can obtain the manager currently under development via
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
or
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link omogućuje preuzimanje datoteka bez prijave na GitHub račun.)

<!-- /tip -->

<!-- warning -->

Osim grane **main**, sve su ostale grane testne grane. Molimo vas da, osim ako
to nije zatraženo, ne šaljete nikakve povratne informacije dok radite na tim
granama.

<!-- /warning -->

### Datoteke upravitelja {#manager-files}

Datoteke izdanja BakaSU-a sada u nazivu imaju nekoliko oznaka kako slijedi:

- `arm64` (bez `wear`) preporučuje se za **većinu uređaja**.
- `-wear` je upravitelj za nosive uređaje (Wear OS). Nemojte koristiti verziju
  `-wear` za uređaje koji nisu nosivi.
- `universal` je univerzalni APK kompatibilan sa svim podržanim arhitekturama.
  Međutim, njegova je veličina datoteke znatno veća od izdanja za pojedine
  arhitekture, pa se preporučuje preuzimanje APK-a koji odgovara arhitekturi
  vašeg uređaja.

## Instalacija {#Installation}

BakaSU nudi sljedeće dvije metode instalacije:

### LKM instalacija {#LKM}

<!-- tip -->

Ovaj je dio premješten na [ovu stranicu](./install/gki.md#lkm).

<!-- /tip -->

### Instalacija GKI2/GKI1/Non-GKI jezgre (AnyKernel3) {#builtin}

Iako BakaSU Manager ima ugrađenu metodu instalacije `AnyKernel3`, ta se opcija
neće prikazati ako upravitelj **NEMA** root pristup. Da biste je omogućili,
možda ćete morati poduzeti sljedeće korake

1. Fleširajte AnyKernel3 nakon LKM instalacije kako biste dodijelili root.

2. Korištenje `magiskboot` za ručno zakrpavanje boot.img.

#### Ručno zakrpajte boot.img {#manual-patch-boot}

<!-- info title -->

Napomena

Ovaj je dio preuzet iz [službene dokumentacije za
KernelSU](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

Službena verzija alata `magiskboot` može se pokrenuti samo na Android uređajima;
ako ga želite pokrenuti na računalu, možete isprobati drugu opciju.

##### Priprema

1. Nabavite tvorničku `boot.img` svog uređaja. Možete je dobiti od proizvođača
   vašeg uređaja. Možda će vam trebati
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Raspakirajte AnyKernel3 paket i izdvojite datoteku `Image`, što je datoteka
   jezgre KernelSU-a.

##### Korištenje magiskboota na Android uređajima {#using-magiskboot-on-Android-devices}

1. Preuzmite najnoviji Magisk s [GitHub
   izdanja](https://github.com/topjohnwu/Magisk/releases).
2. Preimenujte `Magisk-*(version).apk` u `Magisk-*.zip` i raspakirajte ga.
3. Pošaljite `Magisk-*/lib/arm64-v8a/libmagiskboot.so` na svoj uređaj putem
   ADB-a:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Pošaljite tvorničku boot.img i Image iz AnyKernel3 na svoj uređaj.
5. Uđite u ADB ljusku i pokrenite `cd /data/local/tmp/` da biste ušli u taj
   direktorij, zatim `chmod +x magiskboot`
6. Uđite u ADB ljusku i pokrenite `cd /data/local/tmp/`, zatim izvršite
   `./magiskboot unpack boot.img` za raspakiravanje `boot.img`; dobit ćete
   datoteku `kernel`, što je vaša tvornička jezgra.
7. Zamijenite `kernel` s `Image` izvršavanjem naredbe: `mv -f Image kernel`.
8. Izvršite `./magiskboot repack boot.img` za ponovno pakiranje boot slike;
   dobit ćete datoteku `new-boot.img`. Tu datoteku fleširajte na uređaj putem
   fastboota.

##### Korištenje magiskboota na Windows/macOS/Linux računalu {#using-magiskboot-on-PC}

1. Preuzmite odgovarajuću `magiskboot` binarnu datoteku za svoj OS s
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Pripremite tvorničku `boot.img` i `Image` na svom računalu.
3. Pokrenite `chmod +x magiskboot`.
4. Uđite u odgovarajući direktorij i izvršite `./magiskboot unpack boot.img` za
   raspakiravanje `boot.img`; dobit ćete datoteku `kernel`, što je vaša
   tvornička jezgra.
5. Zamijenite `kernel` s `Image` izvršavanjem naredbe: `mv -f Image kernel`.
6. Izvršite `./magiskboot repack boot.img` za ponovno pakiranje boot slike;
   dobit ćete datoteku `new-boot.img`. Tu datoteku fleširajte na uređaj putem
   fastboota.

<!-- info -->

Službeni `magiskboot` može normalno raditi u `Linux` okruženjima; ako ste
korisnik Linuxa, možete koristiti službenu verziju.

<!-- /info -->
