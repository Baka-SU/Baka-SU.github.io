---
sidebar: { group: "Difference with KernelSU", order: 11 }
description: 了解 BakaSU 如何集成 SUSFS，以及使用管理器中的 SUSFS 设置需要哪些内核支持。
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) 是一组为 KernelSU 开发的可选 Linux
内核补丁。它可以改变 Android 应用看到的部分文件系统信息，包括文件路径、挂载信息和文件元数据。

## BakaSU 提供了哪些支持 {#integration}

BakaSU 在内核驱动、管理器和用户空间守护进程中集成了 SUSFS。只要内核支持 SUSFS，你就可以在 **BakaSU
管理器**的专用页面中调整设置。守护进程（`ksud`）负责将这些设置应用到内核。

可用功能取决于内核。即使两台设备安装了同一版本的 BakaSU 管理器，如果内核的编译配置不同，可用的选项也可能不同。

## 内核要求 {#requirements}

**仅安装或更新 BakaSU 管理器无法为内核添加 SUSFS 支持。** 如果你使用预编译内核，请查看发布说明中是否明确提到支持 SUSFS。支持
BakaSU 的内核不一定集成了 SUSFS。

对于内核维护者，BakaSU 提供了 **SUSFS
内联钩子**（`CONFIG_KSU_SUSFS`）模式，可替代追踪点系统调用重定向或手动钩子。三种模式互斥，只能选择一种。使用 SUSFS
模式还需要相应的内核侧补丁。有关内核兼容性和编译步骤，请参阅[构建指南中的 SUSFS 章节](/guide/build/#susfs)。

<!-- warning title -->

非 GKI 内核

SUSFS 上游已不再支持非 GKI 内核。BakaSU 支持旧版内核，并不意味着这些内核也支持 SUSFS。

<!-- /warning -->
