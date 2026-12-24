---
sidebar: { group: KernelSU, order: 5 }
description: Lesser-known KernelSU features, such as loading a custom shell rc file for su from /data/adb/ksu/.ksurc.
---

# Скрытые возможности

## .ksurc

По умолчанию `/system/bin/sh` загружает `/system/etc/mkshrc`.

Вы можете заставить su загружать пользовательский rc-файл, создав файл
`/data/adb/ksu/.ksurc`.
