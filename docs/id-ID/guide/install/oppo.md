---
description: "Bandingkan instalasi LKM dengan build kernel kustom untuk perangkat OPPO dan pelajari mengapa perubahan F2FS oleh OPPO membuat image GKI generik tidak dapat digunakan."
sidebar: { "label": "Perangkat OPPO",
 "order": 20, "group": "Memulai", "parent": "/guide/install" }
---

# Perangkat OPPO

Halaman ini membahas proses instalasi BakaSU untuk perangkat OPPO.

<!-- warning -->

Cadangkan data penting dan siapkan image stok yang sesuai dengan versi sistem
Anda saat ini sebelum melakukan flash.

<!-- /warning -->

## Instalasi LKM

Instalasi LKM sama dengan pada perangkat GKI standar. Lihat [instalasi LKM untuk
perangkat GKI generik](/guide/install/gki/#lkm).

## Instalasi GKI

Karena modifikasi OPPO pada `f2fs`, image GKI generik tidak dapat digunakan.
Anda perlu mengompilasi kernel sendiri dari kode sumber terbuka OPPO. Lihat
[panduan build kernel perangkat GKI](/guide/install/gki/#built-in).

Proyek-proyek berikut juga menggunakan `GitHub Actions` untuk dengan cepat
membangun image kernel dengan `BakaSU`.

<!-- devices: oppo_kernel_action_build.json -->
