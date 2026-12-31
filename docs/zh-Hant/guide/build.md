---
sidebar: { "label": "Building BakaSU Kernel", "order": 10, "group": "Get started", "collapsed": true }
description: 如何將 BakaSU 整合到您的核心。
---

# 如何整合 BakaSU {#introduction}

<!-- info -->

本文件改編自[KernelSU 官方文件](https://kernelsu.org)。

<!-- /info -->

BakaSU 可以整合到 GKI 與 non-GKI 核心中。目前支援低至 <mark>**3.4 版**</mark> 的核心，理論上也可能支援更舊的版本。

由於 non-GKI 核心的**碎片化**，我們沒有通用的編譯方式，因此無法提供 non-GKI 的 boot.img。不過，您可以自行編譯整合了 BakaSU
的核心。

首先，您應該能夠從核心原始碼編譯出可開機的核心。如果核心不是開源的，就很難在您的裝置上執行 BakaSU。

如果您能編譯出可開機的核心，就可以依照本指南將 BakaSU 加入您的核心。

## 編譯您的第一個核心 {#build-first-kernel}

<!-- warning -->

本節僅適用於 GKI 裝置。

<!-- /warning -->

### 同步核心原始碼 {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

`<kernel_manifest.xml>` 檔案是一份能唯一識別組建的 manifest，可讓組建具備可重現性。為此，您應該從 [GKI
發行組建](https://source.android.com/docs/core/architecture/kernel/gki-release-builds)下載
manifest 檔案。

### 開始編譯 {#start-building}

請先參閱[編譯核心](https://source.android.com/docs/setup/build/building-kernels)。

例如，若要編譯 `aarch64` 核心映像檔：

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>別忘了加上 `LTO=thin` 旗標；否則如果您的電腦記憶體少於 24 GB，編譯可能會失敗。</mark>

<!-- tip -->

從 Android 13 開始，核心是使用 `bazel` 編譯：

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## 編譯整合了 BakaSU 的核心 {#build-kernel-with-bakasu}

首先，將 BakaSU 加入您的核心原始碼樹：

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

請選擇下列 hook 模式中的**一種**來將 BakaSU 整合到您的核心：

<!-- danger -->

這三種 hook 模式彼此互斥，請勿啟用超過一種。

<!-- /danger -->

### Hook 模式 {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

這是 BakaSU 的預設 hook 模式。上游 KernelSU 於 [2026 年 3 月 22
日](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
引入此變更，並自 [v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0)
起預設使用。它使用 GKI tracepoint 重新導向系統呼叫，因此您不需要手動將 hook 插入核心原始碼。

此模式僅保證與執行 Linux 5.10 以上版本、架構為 `arm64-v8a` 或 `x86_64` 的 **GKI 2.0
核心**相容。僅有核心版本是不夠的。對於 non-GKI、GKI 1.0 或 32 位元 ARM 核心，請使用下方所述的手動 hook。

請在裝置的 `defconfig` 中啟用下列選項：

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### 手動 hook {#manual-hook}

請在裝置的 `defconfig` 中啟用下列選項：

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

然後將 [BakaSU 的 hook](manual-integrate.md) 加入您的核心並重新編譯。

#### SUSFS {#susfs}

<!-- warning -->

SUSFS 已**不再支援** non-GKI 核心。如果您想在 non-GKI 核心上使用 SUSFS，請手動從 `gki-android12-5.10`
分支移植修補程式。

<!-- /warning -->

<!-- danger -->

BakaSU 核心程式碼中的 SUSFS 部分**更新自 SUSFS 儲存庫**。如果您遇到編譯錯誤或開機問題，請先查看 SUSFS 儲存庫的更新日誌。

如果您確定 BakaSU 的 SUSFS 核心程式碼尚未更新，請將此問題回報給 BakaSU。

<!-- /danger -->

請在裝置的 `defconfig` 中啟用下列選項：

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

然後，在 [SUSFS 儲存庫](https://gitlab.com/simonpunk/susfs4ksu)
中選擇與您的核心版本相符的分支，並依照指示套用**核心端修補程式**；完成變更後重新編譯核心。
