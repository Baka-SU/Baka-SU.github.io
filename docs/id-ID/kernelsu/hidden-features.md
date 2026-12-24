---
sidebar: { group: KernelSU, order: 5 }
description: Lesser-known KernelSU features, such as loading a custom shell rc file for su from /data/adb/ksu/.ksurc.
---

# Fitur tersembunyi

## .ksurc

Secara bawaan, `/system/bin/sh` akan memuat `/system/etc/mkshrc`.

Anda dapat membuat `su` memuat berkas rc khusus dengan membuat berkas
`/data/adb/ksu/.ksurc`.
