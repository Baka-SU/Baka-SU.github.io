---
sidebar: { group: KernelSU, order: 5 }
description: KernelSU 的一些鲜为人知的功能，例如从 /data/adb/ksu/.ksurc 加载用于 su 的自定义 shell rc 文件。
---

# 隐藏功能

## .ksurc

默认情况下，`/system/bin/sh` 会加载 `/system/etc/mkshrc`。

可以通过创建 `/data/adb/ksu/.ksurc` 文件来让 su 加载该文件而不是 `/system/etc/mkshrc`。
