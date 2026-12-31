---
sidebar: { "label": "Compilazione del kernel BakaSU", "order": 10, "group": "Per iniziare", "collapsed": true }
description: Come integrare BakaSU nel tuo kernel.
---

# Come integrare BakaSU {#introduction}

<!-- info -->

::: info This document is adapted from the [KernelSU Official
Documentation](https://kernelsu.org). :::

<!-- /info -->

BakaSU può essere integrato nei kernel GKI e non GKI. Attualmente supporta
kernel fino alla <mark>**versione 3.4**</mark> e potrebbe teoricamente
supportare versioni precedenti.

A causa della **frammentazione** dei kernel non GKI, non disponiamo di un modo
universale per compilarli; pertanto, non possiamo fornire un boot.img per kernel
non GKI. Tuttavia, puoi compilare tu stesso il kernel con BakaSU integrato.

Innanzitutto, devi essere in grado di compilare un kernel avviabile dal codice
sorgente del kernel. Se il kernel non è open source, è difficile eseguire BakaSU
sul tuo dispositivo.

Se riesci a compilare un kernel avviabile, puoi aggiungere BakaSU al tuo kernel
seguendo questa guida.

## Compila il tuo primo kernel {#build-first-kernel}

<!-- warning -->

::: warning This section applies only to GKI devices. :::

<!-- /warning -->

### Sincronizza il codice sorgente del kernel {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

Il file `<kernel_manifest.xml>` è un manifest che identifica univocamente una
build, consentendoti di renderla riproducibile. Per farlo, dovresti scaricare il
file manifest dalle [build di rilascio
GKI](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Inizia la compilazione {#start-building}

Consulta prima [Compilazione dei
kernel](https://source.android.com/docs/setup/build/building-kernels).

Ad esempio, per compilare un'immagine del kernel `aarch64`:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Non dimenticare di aggiungere il flag `LTO=thin`; in caso contrario, la
compilazione potrebbe fallire se il tuo computer dispone di meno di 24 GB di
memoria.</mark>

<!-- tip -->

::: tip

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Compila un kernel con BakaSU integrato {#build-kernel-with-bakasu}

Innanzitutto, aggiungi BakaSU al tuo albero dei sorgenti del kernel:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Scegli **una** delle seguenti modalità di hook per integrare BakaSU nel tuo
kernel:

<!-- danger -->

::: danger The three hook modes are mutually exclusive. Do not enable more than
one. :::

<!-- /danger -->

### Modalità di hook {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Questa è la modalità di hook predefinita di BakaSU. KernelSU upstream ha
introdotto la modifica il [22 marzo
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
e la usa per impostazione predefinita da
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). Utilizza i
tracepoint GKI per reindirizzare le chiamate di sistema, quindi non è necessario
inserire hook manualmente nel codice sorgente del kernel.

Questa modalità è garantita compatibile solo con **kernel GKI 2.0 con Linux 5.10
o successivo** su `arm64-v8a` o `x86_64`. La sola versione del kernel non basta.
Per i kernel non GKI, GKI 1.0 o ARM a 32 bit, usa gli hook manuali descritti di
seguito.

Abilita queste opzioni nel `defconfig` del tuo dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Hook manuali {#manual-hook}

Abilita queste opzioni nel `defconfig` del tuo dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Poi aggiungi gli [hook di BakaSU](manual-integrate.md) al tuo kernel e
ricompilalo.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS **non è più supportato** per i kernel non GKI. Se vuoi usare SUSFS su un
kernel non GKI, esegui manualmente il backport delle patch dal branch
`gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

::: danger BakaSU's SUSFS part of the kernel code is **updated from the SUSFS
repository**. If you encounter build errors or boot problems, please CHECK the
update log of the SUSFS repository FIRST.

If you are sure that BakaSU's SUSFS kernel code has not been updated, please
report this issue to BakaSU. :::

<!-- /danger -->

Abilita queste opzioni nel `defconfig` del tuo dispositivo:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Poi, nel [repository SUSFS](https://gitlab.com/simonpunk/susfs4ksu), scegli il
branch che corrisponde alla versione del tuo kernel e applica le **patch lato
kernel** come indicato; dopo aver apportato le modifiche, ricompila il kernel.
