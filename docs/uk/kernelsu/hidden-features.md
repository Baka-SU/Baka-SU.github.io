---
sidebar: { group: KernelSU, order: 5 }
description: Маловідомі функції KernelSU, зокрема завантаження власного rc-файлу оболонки для su з /data/adb/ksu/.ksurc.
---

# Приховані функції

## .ksurc

За замовчуванням `/system/bin/sh` завантажує `/system/etc/mkshrc`.

Ви можете змусити su завантажувати власний rc-файл, створивши файл
`/data/adb/ksu/.ksurc`.
