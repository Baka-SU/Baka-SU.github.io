---
sidebar: { group: KernelSU, order: 5 }
description: Fitur KernelSU yang kurang dikenal, seperti memuat file rc shell kustom untuk su dari /data/adb/ksu/.ksurc.
---

# Fitur tersembunyi

## .ksurc

Secara default, `/system/bin/sh` memuat `/system/etc/mkshrc`.

Anda dapat membuat su memuat file rc yang disesuaikan dengan membuat file
`/data/adb/ksu/.ksurc`.
