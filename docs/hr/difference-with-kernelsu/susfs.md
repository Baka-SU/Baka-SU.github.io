---
sidebar: { group: "Difference with KernelSU", order: 11 }
description: Learn how BakaSU integrates SUSFS and what support your kernel needs before you can use the manager's SUSFS settings.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) is an optional set of Linux
kernel patches for KernelSU. It changes how Android apps see parts of the
filesystem, including file paths, mount information, and file metadata.

## What BakaSU adds {#integration}

BakaSU integrates SUSFS into the driver, the manager, and the userspace daemon.
On a supported kernel, you can manage SUSFS from a dedicated page in **BakaSU
Manager**. The daemon (`ksud`) applies your settings to the kernel.

The kernel determines which features are available. Two devices running the same
version of BakaSU Manager can support different options if their kernels were
built differently.

## Kernel requirements {#requirements}

**Installing or updating BakaSU Manager alone does not add SUSFS to your
kernel.** If you use a prebuilt kernel, check its release notes for explicit
SUSFS support. A build that supports BakaSU does not necessarily include SUSFS.

For kernel maintainers, BakaSU provides **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) as an alternative to Tracepoint Syscall Redirect and manual
hooks. These three modes are mutually exclusive. The SUSFS mode also requires
the corresponding kernel-side patches. See the [SUSFS section of the build
guide](/guide/build/#susfs) for kernel compatibility and build instructions.

<!-- warning title -->

::: warning Non-GKI kernels Upstream SUSFS no longer supports non-GKI kernels.
BakaSU's support for older kernels does not mean that SUSFS is available on
those kernels. :::

Izvorni (upstream) SUSFS više ne podržava jezgre koje nisu GKI. To što BakaSU
pruža podršku za starije jezgre ne znači da je SUSFS dostupan na tim jezgrama.

<!-- /warning -->
