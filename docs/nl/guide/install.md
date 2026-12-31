---
description: "Kies de juiste BakaSU Manager-APK voor je apparaat, vergelijk LKM- en AnyKernel3-installatiemethoden en leer boot.img handmatig patchen."
sidebar: { "label": "Installatie", "order": 0, "group": "Aan de slag", "collapsed": false }
---

# BakaSU installeren {#install}

<!-- tip -->

::: tip We assume you already have basic firmware flashing skills and bricking
recovery knowledge, so this section of the documentation will not be overly
detailed. :::

<!-- /tip -->

## Manager downloaden {#Get-manager}

De nieuwste Release-versie van Manager: [![Nieuwste
release](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

::: tip Besides,you can obtain the manager currently under development via
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
or
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link allows downloading files without logging into a GitHub account.)
:::

<!-- /tip -->

<!-- warning -->

::: warning Except for the **main** branch, all other branches are testing
branches. Unless requested, please do not provide any feedback when working with
these branches. :::

<!-- /warning -->

### Manager-bestanden {#manager-files}

De release-artefacten van BakaSU bevatten tegenwoordig enkele aanwijzingen in
hun bestandsnaam, als volgt:

- `arm64` (zonder `wear`) wordt aanbevolen voor **de meeste apparaten**.
- `-wear` is de manager voor draagbare apparaten (Wear OS). Gebruik de versie
  met `-wear` niet voor niet-draagbare apparaten.
- `universal` is een universele APK die compatibel is met alle ondersteunde
  architecturen. Het bestand is echter aanzienlijk groter dan builds voor een
  specifieke architectuur, dus het wordt aanbevolen de APK te downloaden die
  overeenkomt met de architectuur van je apparaat.

## Installeren {#Installation}

BakaSU biedt de volgende twee installatiemethoden:

### LKM-installatie {#LKM}

<!-- tip -->

::: tip This part has been moved to [this page](./install/gki.md#lkm). :::

<!-- /tip -->

### Installatie van GKI2/GKI1/niet-GKI-kernels (AnyKernel3) {#builtin}

Hoewel BakaSU Manager een ingebouwde installatiemethode met `AnyKernel3` heeft,
wordt deze optie niet weergegeven als de Manager **GEEN** roottoegang heeft.
Mogelijk moet je de volgende stappen uitvoeren om de optie in te schakelen:

1. Flash AnyKernel3 na de LKM-installatie om rootrechten te verlenen.

2. Handmatig boot.img patchen met `magiskboot`.

#### boot.img handmatig patchen {#manual-patch-boot}

<!-- info title -->

::: info Note This part picked from [KernelSU official Documentation]{1} :::

The official build of `magiskboot` can only run on Android devices, if you want
to run it on PC, you can try the second option.

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

De officiële build van `magiskboot` kan alleen op Android-apparaten draaien; als
je het op een pc wilt uitvoeren, kun je de tweede optie proberen.

##### Voorbereiding

1. Verkrijg het fabrieks-`boot.img` van je apparaat. Je kunt dit bij de
   fabrikant van je apparaat krijgen. Mogelijk heb je
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go) nodig.
2. Pak het AnyKernel3-pakket uit en haal het bestand `Image` eruit; dit is het
   kernelbestand van KernelSU.

##### magiskboot op Android-apparaten gebruiken {#using-magiskboot-on-Android-devices}

1. Download de nieuwste Magisk van [GitHub
   Releases](https://github.com/topjohnwu/Magisk/releases).
2. Hernoem `Magisk-*(version).apk` naar `Magisk-*.zip` en pak het zipbestand
   uit.
3. Stuur `Magisk-*/lib/arm64-v8a/libmagiskboot.so` via ADB naar je apparaat:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Stuur het fabrieks-boot.img en het bestand Image uit AnyKernel3 naar je
   apparaat.
5. Ga naar de ADB-shell, ga naar de map `cd /data/local/tmp/` en voer vervolgens
   `chmod +x magiskboot` uit.
6. Ga naar de ADB-shell, ga naar de map `cd /data/local/tmp/` en voer
   `./magiskboot unpack boot.img` uit om `boot.img` uit te pakken. Je krijgt dan
   een bestand `kernel`; dit is je fabriekskernel.
7. Vervang `kernel` door `Image` met de opdracht: `mv -f Image kernel`.
8. Voer `./magiskboot repack boot.img` uit om het bootimage opnieuw te
   verpakken. Je krijgt dan een bestand `new-boot.img`; flash dit bestand naar
   het apparaat met fastboot.

##### magiskboot op een Windows-/macOS-/Linux-pc gebruiken {#using-magiskboot-on-PC}

1. Download het bij je besturingssysteem passende `magiskboot`-programma van
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Bereid het fabrieks-`boot.img` en `Image` voor op je pc.
3. Voer `chmod +x magiskboot` uit.
4. Ga naar de betreffende map en voer `./magiskboot unpack boot.img` uit om
   `boot.img` uit te pakken. Je krijgt dan een bestand `kernel`; dit is je
   fabriekskernel.
5. Vervang `kernel` door `Image` met de opdracht: `mv -f Image kernel`.
6. Voer `./magiskboot repack boot.img` uit om het bootimage opnieuw te
   verpakken. Je krijgt dan een bestand `new-boot.img`; flash dit bestand naar
   het apparaat met fastboot.

<!-- info -->

::: info Official `magiskboot` can run in `Linux` environments normally, if
you're a Linux user, you can use the official build. :::

<!-- /info -->
