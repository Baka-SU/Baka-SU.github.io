---
description: "Choisir le fichier APK du gestionnaire BakaSU adapté à votre appareil, comparer les méthodes d'installation LKM et AnyKernel3, et apprendre à patcher manuellement le fichier boot.img."
sidebar: { "label": "Installation", "order": 0, "group": "Introduction", "collapsed": false }
---

# Installing BakaSU {#install}

<!-- tip -->

::: tip We assume you already have basic firmware flashing skills and bricking
recovery knowledge, so this section of the documentation will not be overly
detailed. :::

<!-- /tip -->

## Get Manager {#Get-manager}

The latest Release Manager version: [![Latest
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

### Manager Files {#manager-files}

Now BakaSU release artifacts have some notes on its filename as follows:

- `arm64`(without `wear`) is recommended for **most devices**.
- `-wear` is manager for wearable devices (Wear OS). Do not use the `-wear`
  version for non-wearable devices.
- `universal` is a universal APK compatible with all supported architectures.
  However, its file size is significantly larger than architecture-specific
  builds, so downloading the APK matching your device's architecture is
  recommended.

## Install {#Installation}

BakaSU provides the following two installation methods:

### LKM Installation {#LKM}

<!-- tip -->

::: tip This part has been moved to [this page](./install/gki.md#lkm). :::

<!-- /tip -->

### GKI2/GKI1/Non-GKI Kernel (AnyKernel3) Installation {#builtin}

Although the BakaSU Manager has a built-in `AnyKernel3` installation method,
this option will not be displayed if the Manager does **NOT** have ROOT access.
You may need to perform the following steps to enable it

1. Flash AnyKernel3 after LKM installation to grant root.

2. Using `magiskboot` to manual patch boot.img.

#### Patch boot.img manually {#manual-patch-boot}

<!-- info title -->

::: info Note This part picked from [KernelSU official Documentation]{1} :::

The official build of `magiskboot` can only run on Android devices, if you want
to run it on PC, you can try the second option.

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

La version officielle de `magiskboot` ne s'exécute que sur des appareils
Android. Pour l'exécuter sur un PC, essayer la seconde option.

##### Preparation

1. Get your device's stock `boot.img`. You can get it from your device
   manufacturers. You may need
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Unpack the AnyKernel3 package and get the `Image` file, which is the kernel
   file of KernelSU.

##### Using magiskboot on Android devices {#using-magiskboot-on-Android-devices}

1. Download latest Magisk from [GitHub
   Releases](https://github.com/topjohnwu/Magisk/releases).
2. Rename `Magisk-*(version).apk` to `Magisk-*.zip` and unzip it.
3. Push `Magisk-*/lib/arm64-v8a/libmagiskboot.so` to your device by ADB:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Push stock boot.img and Image in AnyKernel3 to your device.
5. Enter ADB shell and run `cd /data/local/tmp/` directory, then
   `chmod +x magiskboot`
6. Enter ADB shell and run `cd /data/local/tmp/` directory, execute
   `./magiskboot unpack boot.img` to unpack `boot.img`, you will get a `kernel`
   file, this is your stock kernel.
7. Replace `kernel` with `Image` by running the command: `mv -f Image kernel`.
8. Execute `./magiskboot repack boot.img` to repack boot image, and you will get
   a `new-boot.img` file, flash this file to device by fastboot.

##### Using magiskboot on Windows/macOS/Linux PC {#using-magiskboot-on-PC}

1. Download the corresponding `magiskboot` binary for your OS from
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Prepare stock `boot.img` and `Image` in your PC.
3. Run `chmod +x magiskboot`.
4. Enter the corresponding directory, execute `./magiskboot unpack boot.img` to
   unpack `boot.img`, you will get a `kernel` file, this is your stock kernel.
5. Replace `kernel` with `Image` by running the command: `mv -f Image kernel`.
6. Execute `./magiskboot repack boot.img` to repack the boot image, and you will
   get a `new-boot.img` file, flash this file to device by fastboot.

<!-- info -->

::: info Official `magiskboot` can run in `Linux` environments normally, if
you're a Linux user, you can use the official build. :::

<!-- /info -->
