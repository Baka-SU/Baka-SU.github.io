---
sidebar: { "label": "构建 BakaSU 内核", "order": 10, "group": "Get started", "collapsed": true }
---

# 如何为内核集成 BakaSU {#introduction}

::: info
这个文档修改自 [KernelSU官方文档](https://kernelsu.org)。
:::

BakaSU 可以被集成到 GKI / 非 GKI 内核中，现在它<mark>**最低**支持到内核 3.4 版本</mark>；理论上也可以支持更低的版本。

由于非 GKI 内核的碎片化**极其严重**，因此通常没有统一的方法来编译它。但你完全可以自己集成 BakaSU 然后编译内核使用。

首先，你必须有能力从你设备的内核源码编译出一个可以开机并且能正常使用的内核，如果内核不开源，这通常难以做到。

如果你已经做好了上述准备，可以通过这个教程来集成 BakaSU 到你的内核之中。

## 构建第一个内核 {#build-first-kernel}

::: warning
本部分仅适用于 GKI 设备。
:::

### 同步内核源码 {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

`<kernel_manifest.xml>` 是一个可以唯一确定构建的清单文件，您可以使用该清单进行可重新预测的构建。 您应该从 [通用内核映像 (GKI) 发布构建](https://source.android.com/docs/core/architecture/kernel/gki-release-builds) 下载清单文件。

### 开始构建 {#start-building}

请先查看 [官方文档](https://source.android.com/docs/setup/build/building-kernels)。

例如，我们需要构建 aarch64 内核镜像：

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>不要忘记添加 `LTO=thin`，否则，如果您的计算机内存小于 24GB，构建可能会失败。</mark>

::: tip

从 Android 13 开始，内核由 `bazel` 构建:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

:::

## 构建集成 BakaSU 的内核 {#build-kernel-with-bakasu}

把 BakaSU 添加到你的内核源码树，在内核的根目录执行以下命令：

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

然后，**选择以下一种钩子模式**来将 BakaSU 集成到你的内核中：

::: danger
三种钩子模式互斥，请勿同时启用！
:::

### 钩子模式 {#hook-mode}

#### 追踪点系统调用重定向 {#tracepoint-syscall-redirect}

这是 BakaSU 的默认钩子模式。上游 KernelSU 于 [2026 年 3 月 22 日](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade) 引入这项改动，自 [v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0) 起默认使用该模式。它通过 GKI 追踪点重定向系统调用，无需手动在内核源码中插入钩子。这也是 LKM 工作模式下使用的集成方法。

此模式仅保证兼容 <mark>Linux 5.10 及以上的 GKI 2.0 内核</mark>，且设备架构必须是 `arm64-v8a` 或 `x86_64` 。仅满足版本要求并不够。如果使用非 GKI、GKI 1.0 或 32 位 ARM 内核，请改用下方的手动钩子。

在设备的 `defconfig` 中启用以下选项：

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```
然后重新编译内核。

::: tip

请注意，某些设备的 defconfig 文件可能在 `arch/arm64/configs/设备代号_defconfig` 或位于 `arch/arm64/configs/vendor/设备代号_defconfig` 。

在您的 defconfig 文件中，将 `CONFIG_KSU` 设置为 `y` 以启用 BakaSU，设置为 `n` 以禁用 BakaSU。

:::

#### 手动钩子 {#manual-hook}

在设备的 `defconfig` 中启用以下选项：

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

然后将 [BakaSU 调用添加到内核源代码](manual-integrate.md) 中，改完之后重新编译内核。

#### SUSFS {#susfs}

::: warning
SUSFS 官方 **已放弃 NonGKI 支持**，如需在 NonGKI 使用 SUSFS，请自行从 `gki-android12-5.10` 移植。
:::

::: danger
BakaSU 的 SUSFS 部分的内核代码是跟随 SUSFS 仓库更新的，如遇到构建错误或开机卡一屏等问题，请自行检查 SUSFS 仓库的更新日志。

如确认 BakaSU 的 SUSFS 部分的内核代码没有更新，再向 BakaSU 报告此问题。
:::

在设备的 `defconfig` 中启用以下选项：

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

然后，在 [SUSFS 仓库](https://gitlab.com/simonpunk/susfs4ksu) 中根据你的内核版本选择分支并按照指导打**内核侧**补丁，改完之后重新编译内核。
