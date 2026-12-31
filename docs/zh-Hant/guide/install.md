---
description: "Choose the right BakaSU Manager APK for your device, compare LKM and AnyKernel3 installation methods, and learn how to patch boot.img manually."
sidebar: { "label": "Install", "order": 0, "group": "開始使用", "collapsed": false }
---

# 安裝 BakaSU {#install}

<!-- tip -->

我們假設您已具備基本的韌體刷入技巧與變磚救援知識，因此本節文件不會過於詳細。

<!-- /tip -->

## 取得管理員 {#Get-manager}

最新的正式版管理員版本：[![Latest
release](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

此外，您也可以透過
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
或
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main)
取得目前開發中的管理員。

（Nightly.link 可讓您下載檔案而無須登入 GitHub 帳號。）

<!-- /tip -->

<!-- warning -->

除 **main** 分支外，其他所有分支皆為測試分支。除非另有要求，否則使用這些分支時請勿提供任何意見回饋。

<!-- /warning -->

### 管理員檔案 {#manager-files}

目前 BakaSU 發佈的產物在檔名上有些說明如下：

- `arm64`（不含 `wear`）推薦用於**大多數裝置**。
- `-wear` 是供穿戴式裝置（Wear OS）使用的管理員。請勿在非穿戴式裝置上使用 `-wear` 版本。
- `universal` 是與所有支援架構相容的通用 APK。不過，其檔案大小明顯大於各架構專用版本，因此建議下載符合您裝置架構的 APK。

## 安裝 {#Installation}

BakaSU 提供下列兩種安裝方式：

### LKM 安裝 {#LKM}

<!-- tip -->

本部分已移至[此頁面](./install/gki.md#lkm)。

<!-- /tip -->

### GKI2/GKI1/Non-GKI 核心（AnyKernel3）安裝 {#builtin}

雖然 BakaSU Manager 內建 `AnyKernel3` 安裝方式，但如果管理員**沒有** ROOT
權限，就不會顯示此選項。您可能需要執行下列步驟來啟用：

1. 在 LKM 安裝後刷入 AnyKernel3 以取得 root 權限。

2. 使用 `magiskboot` 手動修補 boot.img。

#### 手動修補 boot.img {#manual-patch-boot}

<!-- info title -->

注意

本部分節錄自 [KernelSU 官方文件](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

`magiskboot` 的官方組建只能在 Android 裝置上執行，如果您想在電腦上執行，可以嘗試第二個選項。

##### 準備工作

1. 取得裝置的原廠 `boot.img`。您可以從裝置製造商取得。您可能需要
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go)。
2. 解開 AnyKernel3 套件並取得 `Image` 檔案，這是 KernelSU 的核心檔案。

##### 在 Android 裝置上使用 magiskboot {#using-magiskboot-on-Android-devices}

1. 從 [GitHub Releases](https://github.com/topjohnwu/Magisk/releases) 下載最新的
   Magisk。
2. 將 `Magisk-*(version).apk` 重新命名為 `Magisk-*.zip` 並解壓縮。
3. 透過 ADB 將 `Magisk-*/lib/arm64-v8a/libmagiskboot.so`
   推送到您的裝置：`adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. 將原廠 boot.img 與 AnyKernel3 中的 Image 推送到您的裝置。
5. 進入 ADB shell 並切換到 `cd /data/local/tmp/` 目錄，然後執行 `chmod +x magiskboot`
6. 進入 ADB shell 並切換到 `cd /data/local/tmp/` 目錄，執行 `./magiskboot unpack boot.img`
   解開 `boot.img`，您會得到一個 `kernel` 檔案，這就是您的原廠核心。
7. 執行下列命令將 `kernel` 替換為 `Image`：`mv -f Image kernel`。
8. 執行 `./magiskboot repack boot.img` 重新封裝開機映像檔，您會得到一個 `new-boot.img` 檔案，請透過
   fastboot 將此檔案刷入裝置。

##### 在 Windows/macOS/Linux 電腦上使用 magiskboot {#using-magiskboot-on-PC}

1. 從
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)
   下載適用於您作業系統的 `magiskboot` 二進位檔。
2. 在電腦上準備原廠 `boot.img` 與 `Image`。
3. 執行 `chmod +x magiskboot`。
4. 進入對應目錄，執行 `./magiskboot unpack boot.img` 解開 `boot.img`，您會得到一個 `kernel`
   檔案，這就是您的原廠核心。
5. 執行下列命令將 `kernel` 替換為 `Image`：`mv -f Image kernel`。
6. 執行 `./magiskboot repack boot.img` 重新封裝開機映像檔，您會得到一個 `new-boot.img` 檔案，請透過
   fastboot 將此檔案刷入裝置。

<!-- info -->

官方 `magiskboot` 可以在 `Linux` 環境中正常執行，如果您是 Linux 使用者，可以使用官方組建。

<!-- /info -->
