---
sidebar: { group: "Difference with KernelSU", order: 8 }
description: Compare BakaSU and KernelSU, including manager support, kernel compatibility, architectures, SUSFS, and Wear OS.
---

# Summary

## Similarities {#common}

- BakaSU is based on [KernelSU](https://github.com/tiann/KernelSU) and tracks
  upstream updates.
- BakaSU aims to match KernelSU's behavior across kernel versions, including how
  it copies the SELinux policy database.
- BakaSU keeps the interface between the kernel and userspace (UAPI) stable and
  identical to KernelSU's.

## Differences {#difference}

BakaSU adds the following features to KernelSU:

- **[Multiple managers](/difference-with-kernelsu/manager-management/)**: By
  default, you can use BakaSU Manager alongside the official KernelSU Manager or
  KOWSU Manager without uninstalling either app.
- **Configurable manager signatures**: With multi-manager support enabled, you
  can save an additional trusted manager signature in BakaSU Manager. The
  setting persists across reboots.
- **Support for older kernels**: BakaSU supports Linux kernels from 3.4 through
  the latest mainline release. On older devices, you need to [integrate BakaSU
  and build the kernel yourself](/guide/build/).
- **Multiple architectures**: BakaSU supports ARM32, ARM64, x86-64, and 64-bit
  RISC-V. Each hook mode has its own [kernel and architecture
  requirements](/guide/build/#tracepoint-syscall-redirect).
- **[Built-in SUSFS support](/difference-with-kernelsu/susfs/)**: BakaSU Manager
  provides a dedicated settings page for kernels with SUSFS support. `ksud`
  applies the settings.
- **Manager interface and Wear OS support**: BakaSU Manager uses Material 3
  Expressive and has a separate interface for Wear OS. On compatible watches,
  you can also use LKM mode with Tracepoint Syscall Redirect.
- **Module WebUI**: BakaSU adds [Wear OS APIs](/difference-with-kernelsu/webui/)
  for watch layouts, page scaling, and rotary input.
