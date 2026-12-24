---
sidebar: { group: KernelSU, order: 5 }
description: Lesser-known KernelSU features, such as loading a custom shell rc file for su from /data/adb/ksu/.ksurc.
---

# 隠し機能

## .ksurc

デフォルトでは `/system/bin/sh` は `/system/etc/mkshrc` を読み込みます。

`/data/adb/ksu/.ksurc` ファイルを作成することで、カスタマイズした rc ファイルを su に読み込ませられます。
