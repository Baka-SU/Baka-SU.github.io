---
sidebar: { "label": "Compilation d'un noyau pour BakaSU", "order": 10, "group": "Introduction", "collapsed": true }
description: Comment intégrer BakaSU à votre noyau.
---

# How to integrate BakaSU {#introduction}

<!-- info -->

::: info This document is adapted from the [KernelSU Official
Documentation](https://kernelsu.org). :::

<!-- /info -->

BakaSU can be integrated into GKI and non-GKI kernels. It currently supports
kernels down to <mark>**version 3.4**</mark> and may theoretically support older
versions.

En raison de la **fragmentation** des noyaux non-GKI, il n'existe pas de méthode
universelle pour les compiler. Par conséquent, nous ne sommes pas en mesure de
fournir un fichier boot.img non-GKI. Il est toutefois possible de compiler le
noyau en y intégrant vous-même BakaSU.

First, you should be able to build a bootable kernel from kernel source code. If
the kernel isn't open source, then it is difficult to run BakaSU for your
device.

If you're able to build a bootable kernel, you can add BakaSU into your kernel
by following this guide.

## Build your first kernel {#build-first-kernel}

<!-- warning -->

::: warning This section applies only to GKI devices. :::

<!-- /warning -->

### Sync the kernel source code {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

The `<kernel_manifest.xml>` file is a manifest that uniquely identifies a build,
allowing you to make it reproducible. To do this, you should download the
manifest file from [GKI release
builds](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Start building {#start-building}

Please check the [Building
kernels](https://source.android.com/docs/setup/build/building-kernels) first.

For example, to build an `aarch64` kernel image:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Don't forget to add the `LTO=thin` flag; otherwise, the build may fail if
your computer has less than 24 GB of memory.</mark>

<!-- tip -->

::: tip

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Build a kernel with BakaSU integrated {#build-kernel-with-bakasu}

First, add BakaSU to your kernel source tree:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Choose **one** of the following hook modes to integrate BakaSU into your kernel:

<!-- danger -->

::: danger The three hook modes are mutually exclusive. Do not enable more than
one. :::

<!-- /danger -->

### Hook modes {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

This is BakaSU’s default hook mode. Upstream KernelSU introduced the change on
[March 22,
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
and has used it by default since
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). It uses GKI
tracepoints to redirect system calls, so you don’t need to insert hooks into the
kernel source manually.

This mode is guaranteed compatible only with **GKI 2.0 kernels running Linux
5.10 or later** on `arm64-v8a` or `x86_64`. The kernel version alone is not
enough. For non-GKI, GKI 1.0, or 32-bit ARM kernels, use the manual hooks
described below.

Enable these options in your device's `defconfig`:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Manual hooks {#manual-hook}

Enable these options in your device's `defconfig`:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Then add [BakaSU's hooks](manual-integrate.md) to your kernel and rebuild it.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS n’est **plus pris en charge** pour les noyaux non-GKI. Pout utiliser SUSFS
avec un noyau non-GKI, il est nécessaire de rétroporter manuellement tous les
correctifs depuis la branche `gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

::: danger BakaSU's SUSFS part of the kernel code is **updated from the SUSFS
repository**. If you encounter build errors or boot problems, please CHECK the
update log of the SUSFS repository FIRST.

If you are sure that BakaSU's SUSFS kernel code has not been updated, please
report this issue to BakaSU. :::

<!-- /danger -->

Enable these options in your device's `defconfig`:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Then, in the [SUSFS repository](https://gitlab.com/simonpunk/susfs4ksu), choose
the branch that matches your kernel version and apply the **kernel-side
patches** as instructed; after making the changes, rebuild the kernel.
