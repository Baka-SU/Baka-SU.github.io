---
sidebar: { group: KernelSU, order: 5 }
description: Малоизвестные возможности KernelSU, например загрузка пользовательского rc-файла оболочки для su из /data/adb/ksu/.ksurc.
---

# Скрытые возможности

## .ksurc

По умолчанию `/system/bin/sh` загружает `/system/etc/mkshrc`.

Вы можете заставить su загружать пользовательский rc-файл, создав файл
`/data/adb/ksu/.ksurc`.
