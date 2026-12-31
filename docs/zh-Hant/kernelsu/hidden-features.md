---
sidebar: { group: KernelSU, order: 5 }
description: 較少人知道的 KernelSU 功能，例如從 /data/adb/ksu/.ksurc 為 su 載入自訂的 shell rc 檔案。
---

# 隱藏功能

## .ksurc

預設情況下，`/system/bin/sh` 會載入 `/system/etc/mkshrc`。

您可以建立 `/data/adb/ksu/.ksurc` 檔案，讓 su 載入自訂的 rc 檔案。
