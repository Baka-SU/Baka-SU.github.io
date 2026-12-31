---
sidebar: { group: KernelSU, order: 5 }
description: Các tính năng ít được biết đến của KernelSU, chẳng hạn như nạp tệp rc shell tùy chỉnh cho su từ /data/adb/ksu/.ksurc.
---

# Tính năng ẩn

## .ksurc

Theo mặc định, `/system/bin/sh` nạp `/system/etc/mkshrc`.

Bạn có thể khiến su nạp tệp rc tùy chỉnh bằng cách tạo tệp
`/data/adb/ksu/.ksurc`.
