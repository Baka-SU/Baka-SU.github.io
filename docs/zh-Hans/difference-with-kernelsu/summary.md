---
sidebar: { group: "Difference with KernelSU", order: 8 }
description: 比较 BakaSU 和 KernelSU 在管理器、内核兼容性、架构、SUSFS 和 Wear OS 支持方面的异同。
---

# 概述

## 相同之处 {#common}

- BakaSU 基于 [KernelSU](https://github.com/tiann/KernelSU) 开发，并持续跟进 KernelSU 的上游更新。
- BakaSU 在不同内核版本上尽量保持与上游一致的行为，例如 SELinux 策略数据库的复制方式
- 并保证内核与用户空间之间的接口（UAPI）稳定、相同。

## 不同之处 {#difference}

BakaSU 在上游基础上做了以下扩展：

- **[多管理器支持](/zh-Hans/difference-with-kernelsu/manager-management/)**：默认情况下，BakaSU 管理器可以与 KernelSU 官方管理器或 KOWSU 管理器同时使用，无需卸载任何一个。
- **动态管理器配置**：启用多管理器支持后，可以在 BakaSU 管理器中额外保存一个受信任的管理器签名，重启后配置仍然有效。
- **旧内核兼容性**：内核支持范围从 Linux 3.4 延伸至主线版本。旧设备需要[自行集成并编译内核](/zh-Hans/guide/build)。
- **多架构支持**：支持 ARM32、ARM64、x86-64 和 64 位 RISC-V。具体钩子模式仍有各自的[内核和架构要求](/zh-Hans/guide/build/#tracepoint-syscall-redirect)。
- **[内置 SUSFS 支持](/zh-Hans/difference-with-kernelsu/susfs/)**：BakaSU 管理器为支持 SUSFS 的内核提供专门的设置页面，由 `ksud` 应用配置。
- **管理器界面与 Wear OS 支持**：BakaSU 管理器采用 Material 3 Expressive 设计，并为 Wear OS 提供独立界面。在兼容的手表上，还可以通过追踪点系统调用重定向使用 LKM 模式。
- **模块 WebUI**：BakaSU 新增了 [Wear OS 接口](/zh-Hans/difference-with-kernelsu/webui/)，方便模块适配手表布局、页面缩放和旋钮操作。
