---
sidebar: { "label": "BakaSU-kernel bouwen", "order": 10, "group": "Aan de slag", "collapsed": true }
description: Hoe je BakaSU in je kernel integreert.
---

# BakaSU integreren {#introduction}

<!-- info -->

::: info This document is adapted from the [KernelSU Official
Documentation](https://kernelsu.org). :::

<!-- /info -->

BakaSU kan worden geïntegreerd in GKI- en niet-GKI-kernels. Momenteel worden
kernels tot en met <mark>**versie 3.4**</mark> ondersteund, en theoretisch zijn
oudere versies mogelijk ook geschikt.

Door de **versnippering** van niet-GKI-kernels hebben we geen universele manier
om ze te bouwen; daarom kunnen we geen niet-GKI-boot.img leveren. Je kunt de
kernel echter zelf bouwen met BakaSU erin geïntegreerd.

Eerst moet je een opstartbare kernel kunnen bouwen uit de kernelbroncode. Als de
kernel niet opensource is, is het moeilijk om BakaSU op je apparaat te
gebruiken.

Als je een opstartbare kernel kunt bouwen, kun je BakaSU toevoegen aan je kernel
door deze handleiding te volgen.

## Bouw je eerste kernel {#build-first-kernel}

<!-- warning -->

::: warning This section applies only to GKI devices. :::

<!-- /warning -->

### Synchroniseer de kernelbroncode {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

Het bestand `<kernel_manifest.xml>` is een manifest dat een build eenduidig
identificeert, zodat je die reproduceerbaar kunt maken. Download daarvoor het
manifestbestand van
[GKI-releasebuilds](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Begin met bouwen {#start-building}

Lees eerst [Kernels
bouwen](https://source.android.com/docs/setup/build/building-kernels).

Om bijvoorbeeld een `aarch64`-kernelimage te bouwen:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Vergeet niet de vlag `LTO=thin` toe te voegen; anders kan de build
mislukken als je computer minder dan 24 GB geheugen heeft.</mark>

<!-- tip -->

::: tip

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Een kernel bouwen met geïntegreerde BakaSU {#build-kernel-with-bakasu}

Voeg eerst BakaSU toe aan je kernelbronboom:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Kies **één** van de volgende hookmodi om BakaSU in je kernel te integreren:

<!-- danger -->

::: danger The three hook modes are mutually exclusive. Do not enable more than
one. :::

<!-- /danger -->

### Hookmodi {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Dit is de standaard hookmodus van BakaSU. Upstream KernelSU introduceerde de
wijziging op [22 maart
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
en gebruikt deze sinds
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0) standaard. De
modus gebruikt GKI-tracepoints om systeemaanroepen om te leiden, zodat je niet
handmatig hooks in de kernelbroncode hoeft in te voegen.

Deze modus is alleen gegarandeerd compatibel met **GKI 2.0-kernels met Linux
5.10 of hoger** op `arm64-v8a` of `x86_64`. De kernelversie alleen is niet
voldoende. Voor niet-GKI-, GKI 1.0- of 32-bits ARM-kernels gebruik je de
hieronder beschreven handmatige hooks.

Schakel deze opties in de `defconfig` van je apparaat in:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Handmatige hooks {#manual-hook}

Schakel deze opties in de `defconfig` van je apparaat in:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Voeg vervolgens [BakaSU's hooks](manual-integrate.md) toe aan je kernel en bouw
die opnieuw.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS wordt **niet langer ondersteund** voor niet-GKI-kernels. Als je SUSFS op
een niet-GKI-kernel wilt gebruiken, backport je de patches handmatig vanuit de
branch `gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

::: danger BakaSU's SUSFS part of the kernel code is **updated from the SUSFS
repository**. If you encounter build errors or boot problems, please CHECK the
update log of the SUSFS repository FIRST.

If you are sure that BakaSU's SUSFS kernel code has not been updated, please
report this issue to BakaSU. :::

<!-- /danger -->

Schakel deze opties in de `defconfig` van je apparaat in:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Kies vervolgens in de [SUSFS-repository](https://gitlab.com/simonpunk/susfs4ksu)
de branch die overeenkomt met je kernelversie en pas de **patches aan de
kernelzijde** toe volgens de instructies; bouw de kernel daarna opnieuw.
