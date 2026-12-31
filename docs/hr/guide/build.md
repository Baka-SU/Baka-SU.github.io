---
sidebar: { "label": "Izgradnja BakaSU kernela", "order": 10, "group": "Početak rada", "collapsed": true }
description: Kako integrirati BakaSU u svoj kernel.
---

# Kako integrirati BakaSU {#introduction}

<!-- info -->

Ovaj dokument je prilagođen iz [Službene dokumentacije
KernelSU-a](https://kernelsu.org).

<!-- /info -->

BakaSU se može integrirati u GKI i Non-GKI jezgre. Trenutačno podržava jezgre
sve do <mark>**verzije 3.4**</mark> i teoretski bi mogao podržavati i starije
verzije.

Zbog **fragmentacije** jezgri koje nisu GKI, ne postoji univerzalan način za
njihovu izgradnju; stoga ne možemo ponuditi boot.img koji nije GKI. Ipak, jezgru
s integriranim BakaSU-om možete izgraditi sami.

Prvo morate moći izgraditi jezgru koja se može pokrenuti iz izvornog koda
jezgre. Ako jezgra nije otvorenog koda, tada je teško pokrenuti BakaSU na vašem
uređaju.

Ako možete izgraditi jezgru koja se može pokrenuti, BakaSU možete dodati u svoju
jezgru slijedeći ovaj vodič.

## Izgradite svoju prvu jezgru {#build-first-kernel}

<!-- warning -->

Ovaj se odjeljak odnosi samo na GKI uređaje.

<!-- /warning -->

### Sinkronizirajte izvorni kod jezgre {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

Datoteka `<kernel_manifest.xml>` je manifest koji jedinstveno određuje izgradnju
i omogućuje njezinu ponovljivost. Da biste to postigli, trebali biste preuzeti
datoteku manifesta iz [GKI
izdanja](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Počnite s izgradnjom {#start-building}

Najprije provjerite [Izgradnja
jezgri](https://source.android.com/docs/setup/build/building-kernels).

Na primjer, za izgradnju `aarch64` slike jezgre:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Ne zaboravite dodati zastavicu `LTO=thin`; u protivnom izgradnja može ne
uspjeti ako vaše računalo ima manje od 24 GB memorije.</mark>

<!-- tip -->

Počevši od Androida 13, kernel se gradi pomoću `bazel`:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Izgradite jezgru s integriranim BakaSU-om {#build-kernel-with-bakasu}

Najprije dodajte BakaSU u stablo izvornog koda svoje jezgre:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Odaberite **jedan** od sljedećih načina kuke za integraciju BakaSU-a u svoju
jezgru:

<!-- danger -->

Tri načina rada kuke međusobno se isključuju. Nemojte uključiti više od jedne.

<!-- /danger -->

### Načini kuke {#hook-mode}

#### Preusmjeravanje sistemskih poziva putem Tracepointa {#tracepoint-syscall-redirect}

Ovo je zadani način kuke u BakaSU-u. Nadograđeni KernelSU uveo je ovu promjenu
[22. ožujka
2026.](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
i od [v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0) koristi je
prema zadanim postavkama. Koristi GKI tracepointe za preusmjeravanje sistemskih
poziva, pa ne morate ručno umetati kuke u izvorni kod jezgre.

Ovaj je način zajamčeno kompatibilan samo s **GKI 2.0 jezgrama koje rade na
Linuxu 5.10 ili novijem** na `arm64-v8a` ili `x86_64`. Sama verzija jezgre nije
dovoljna. Za Non-GKI, GKI 1.0 ili 32-bitne ARM jezgre koristite ručne kuke
opisane u nastavku.

Omogućite sljedeće opcije u `defconfig` svog uređaja:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Ručne kuke {#manual-hook}

Omogućite sljedeće opcije u `defconfig` svog uređaja:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Zatim dodajte [BakaSU kuke](manual-integrate.md) u svoju jezgru i ponovno je
izgradite.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS više **nije podržan** za jezgre koje nisu GKI. Ako želite koristiti SUSFS
na jezgri koja nije GKI, ručno prenesite (backportajte) patcheve iz grane
`gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

::: danger BakaSU's SUSFS part of the kernel code is **updated from the SUSFS
repository**. If you encounter build errors or boot problems, please CHECK the
update log of the SUSFS repository FIRST.

Ako ste sigurni da kod kernel aSUSFS autora BakaSU-a nije ažuriran, molimo
prijavite ovaj problem autoru BakaSU.

<!-- /danger -->

Omogućite sljedeće opcije u `defconfig` svog uređaja:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Zatim u [SUSFS repozitoriju](https://gitlab.com/simonpunk/susfs4ksu) odaberite
granu koja odgovara vašoj verziji jezgre i primijenite **zakrpe na strani
jezgre** prema uputama; nakon promjena ponovno izgradite jezgru.
