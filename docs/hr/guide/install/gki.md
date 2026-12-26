---
description: "Install BakaSU on a GKI device by patching the correct boot image with BakaSU Manager or the online patcher, then flashing it to the matching partition."
sidebar:
  { "label": "Generic GKI Devices", "order": 0, "group": "Get started", "parent": "/guide/install" }
---

# Generic GKI Devices

This page covers the BakaSU installation process for generic GKI devices.

Before starting, identify the device kernel version and KMI, then read the
[general installation guide](/guide/install).

## LKM Installation {#lkm}

After installing BakaSU Manager, tap `Not Installed` to open the installation
screen, then select **LKM patching/installation**.

Select the `boot`, `init_boot`, or `vendor_boot` image matching the installed
firmware. The Manager selects the LKM file from the system KMI, patches the
image, and writes `KernelSU_patched_*.img` to the download directory.

<!-- info title -->

::: info Tips Devices that require `vendor_boot` patching are quite rare, so
normally only the `init_boot` file needs to be patched. :::

Flash the patched image to its corresponding partition, reboot, and open the
Manager again to confirm the installation status.

<!-- /info -->

::: info Tip We also provide an online tool for patching `init_boot`, `boot`, or
`vendor_boot`. :::

<!-- info title -->

::: warning The image and target partition must match. Back up important data
and prepare stock images and recovery tools before flashing. :::

Također nudimo mrežni alat za patchanje datoteka `init_boot`, `boot` ili
`vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Image i ciljna particija moraju se podudarati. Prije postupka zapisivanja
(flashinga) izradite sigurnosnu kopiju važnih podataka te pripremite izvorni
image i alate za oporavak.

<!-- /warning -->

## GKI Installation {#built-in}

See the [Google
documentation](https://source.android.com/docs/setup/build/building-kernels) and
the [BakaSU build guide](/guide/build/#introduction) for details.
