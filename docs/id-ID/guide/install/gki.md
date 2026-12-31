---
description: "Pasang BakaSU pada perangkat GKI dengan menambal image boot yang benar menggunakan BakaSU Manager atau patcher online, lalu mem-flash-nya ke partisi yang sesuai."
sidebar: { "label": "Perangkat GKI Generik",
 "order": 0, "group": "Memulai", "parent": "/guide/install" }
---

# Perangkat GKI Generik

Halaman ini membahas proses instalasi BakaSU untuk perangkat GKI generik.

Sebelum memulai, identifikasi versi kernel perangkat dan KMI, lalu baca [panduan
instalasi umum](/guide/install).

## Instalasi LKM {#lkm}

Setelah memasang BakaSU Manager, ketuk `Not Installed` untuk membuka layar
instalasi, lalu pilih **Patching/instalasi LKM**.

Pilih image `boot`, `init_boot`, atau `vendor_boot` yang sesuai dengan firmware
yang terpasang. Manajer memilih file LKM dari KMI sistem, menambal image, dan
menulis `KernelSU_patched_*.img` ke direktori unduhan.

<!-- info title -->

Kiat

Perangkat yang memerlukan penambalan `vendor_boot` cukup jarang, sehingga
biasanya hanya file `init_boot` yang perlu ditambal.

<!-- /info -->

Flash image yang telah ditambal ke partisi yang sesuai, reboot, lalu buka
Manajer lagi untuk memastikan status instalasi.

<!-- info title -->

Kiat

Kami juga menyediakan alat online untuk menambal `init_boot`, `boot`, atau
`vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Image dan partisi target harus sesuai. Cadangkan data penting dan siapkan image
stok serta alat recovery sebelum melakukan flash.

<!-- /warning -->

## Instalasi GKI {#built-in}

Lihat [dokumentasi
Google](https://source.android.com/docs/setup/build/building-kernels) dan
[panduan build BakaSU](/guide/build/#introduction) untuk detailnya.
