---
sidebar: { group: KernelSU, order: 5 }
description: /data/adb/ksu/.ksurc から su 用のカスタムシェル rc ファイルを読み込むなど、あまり知られていない KernelSU の機能を紹介します。
---

# 隠し機能

## .ksurc

デフォルトでは、`/system/bin/sh` が `/system/etc/mkshrc` を読み込みます。

`/data/adb/ksu/.ksurc` ファイルを作成すると、su にカスタマイズした rc ファイルを読み込ませることができます。
