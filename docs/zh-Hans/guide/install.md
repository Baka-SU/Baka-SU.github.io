---
sidebar: { "label": "安装", "order": 0, "group": "Get started", "collapsed": false }
---

# 安装 BakaSU {#install}

<!-- tip -->

我们默认你已经拥有一定的刷机基础能力，和基本的救砖知识，所以这一部分的文档并不会写得很详细

<!-- /tip -->

## 下载管理器 {#Get-manager}

最新的Release Manager版本：[![Latest
release](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

当然，你也可以通过[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
或者
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main)来获取目前仍在开发中的管理器。

(Nightly.link无需登录GitHub账号即可下载文件)

<!-- /tip -->

<!-- warning -->

除**main**分支外其他分支均为测试分支，除非你受到要求，否则在使用这些分支时不要进行任何反馈

<!-- /warning -->

### 管理器文件 {#manager-files}

BakaSU 的管理器文件有如下注意事项：

- `arm64`(without `wear`) is recommended for **most devices**.
- `-wear`适用于可穿戴设备(Wear OS)。请勿在非可穿戴设备上使用`-wear`版本。
- `universal`是 universal APK，兼容所有支持架构的包。但是，它的文件大小比架构特定的包要大很多，因此建议使用架构特定的包。

## 安装 {#Installation}

BakaSU 提供了以下两种安装方式：

### LKM 安装 {#LKM}

<!-- tip -->

这一部分已转移至[该页面](./install/gki.md#lkm)

<!-- /tip -->

### GKI2/GKI1/非GKI内核（AnyKernel3）安装 {#builtin}

Although the BakaSU Manager has a built-in `AnyKernel3` installation method,
this option will not be displayed if the Manager does **NOT** have ROOT access.
You may need to perform the following steps to enable it

1. 通过 LKM 安装获取root后再进行刷入 AnyKernel3 包。

2. 使用 `magiskboot` 手动修改boot镜像。

#### 手动修改boot镜像 {#manual-patch-boot}

<!-- info title -->

Note

这一部分取自 [KernelSU官方文档](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

Magisk 官方提供的 `magiskboot` 只能运行在 Android/Linux 设备上，如果你想在 macOS/Windows 上使用
`magiskboot` 可以使用第二个方法。

##### 准备

1. Get your device's stock `boot.img`. You can get it from your device
   manufacturers. You may need
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. 解压 AnyKernel3 压缩包并获取 `Image` 文件，该文件即为 KernelSU 的内核文件。

##### 在 Android 设备上使用 magiskboot {#using-magiskboot-on-Android-devices}

1. 在 Magisk 的 [Release 页面](https://github.com/topjohnwu/Magisk/releases) 下载最新的
   Magisk 安装包。
2. 将 `Magisk-*(version).apk` 重命名为 `Magisk-*.zip` 然后解压缩。
3. 将解压后的 `Magisk-*/lib/arm64-v8a/libmagiskboot.so` 文件，使用 adb push
   到手机：`adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. 将原厂 boot.img 和 AnyKernel3 中的 Image 推送到手机。
5. adb shell 进入 /data/local/tmp/ 目录，然后赋予刚 push 文件的可执行权限 `chmod +x magiskboot`
6. adb shell 进入 /data/local/tmp/ 目录，执行 `./magiskboot unpack boot.img` 此时会解包
   `boot.img` 得到一个叫做 `kernel` 的文件，这个文件为你原厂的 kernel。
7. 使用 `Image` 替换 `kernel`: `mv -f Image kernel`。
8. 执行 `./magiskboot repack boot.img` 打包 img，此时你会得到一个 `new-boot.img` 的文件，使用这个文件
   fastboot 刷入设备即可。

##### 在 macOS/Windows/Linux 上使用 magiskboot {#using-magiskboot-on-PC}

1. 在
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)
   下载适合你操作系统的 `magiskboot` 二进制文件。
2. 在你的 PC 上准备好设备原厂的 `boot.img` 和 KernelSU 的` Image`。
3. 执行 `chmod +x magiskboot`
4. 在你的计算机合适的目录中执行 `./magiskboot unpack boot.img` 来解包 `boot.img`, 你会得到一个 `kernel`
   文件，这个文件是你设备原厂的 kernel。
5. 使用 `Image` 替换 `kernel`: `mv -f Image kernel`。
6. 执行 `./magiskboot repack boot.img` 打包 img，此时你会得到一个 `new-boot.img` 的文件，使用这个文件
   fastboot 刷入设备即可。

<!-- info -->

Magisk 官方的 `magiskboot` 可以在 Linux 设备上执行，如果你是 Linux 用户，可以直接用官方版本。

<!-- /info -->
