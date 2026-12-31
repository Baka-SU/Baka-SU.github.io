---
sidebar: { parent: /guide/build, order: 10 }
description: Cara menjalankan KernelSU pada kernel x86_64 yang pengerasan tabel syscall-nya merusak hook syscall KernelSU, dan cara memilih di antara perbaikan yang didukung.
---

# Dukungan x86_64

KernelSU mendukung arsitektur `x86_64` sepenuhnya. Namun, karena perubahan
keamanan kernel upstream baru-baru ini, mengintegrasikan KernelSU pada kernel
`x86_64` modern memerlukan penanganan tambahan agar dispatcher syscall terpadu
kami dapat berfungsi dengan benar.

## Mengapa ini rusak?

Pada versi kernel yang lebih baru, sebuah
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
diperkenalkan untuk mengeraskan tabel syscall. Perubahan ini mengubah cabang
tidak langsung dalam jalur panggilan sistem menjadi serangkaian cabang
kondisional langsung.

Mekanisme `syscall_hook` milik KernelSU bergantung pada modifikasi entri dalam
tabel syscall agar panggilan sistem yang dicegat dapat diarahkan ke dispatcher
terpadu kami. Karena pengerasan baru mengubah jalur syscall, kernel mengabaikan
modifikasi tabel syscall tersebut. Jika KernelSU mencoba memuat dan melakukan
hook pada tabel syscall tanpa menangani keterbatasan ini dengan benar, ia akan
gagal mengarahkan panggilan dan membatalkan inisialisasi secara bersih untuk
mencegah kernel panic.

## Bagaimana cara memperbaikinya?

Ada dua cara yang didukung untuk menangani masalah hook syscall ini pada
`x86_64`:

1. Aktifkan opsi build kernel `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
2. Lanjutkan menggunakan metode patch kode sumber kernel yang asli.

Anda hanya perlu menggunakan salah satunya. Jangan terapkan keduanya secara
bersamaan.

### Opsi 1: Aktifkan `KSU_X86_PATCH_SYSCALL_DISPATCHER`

KernelSU 3.3.0 memperkenalkan mekanisme resmi untuk `x86_64`: opsi build
`KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Saat opsi ini diaktifkan, KernelSU menambal dispatcher syscall yang diperkeras
secara dinamis saat runtime sehingga hook syscall dapat berfungsi tanpa
memerlukan rangkaian patch kode sumber kernel sebelumnya. Ini adalah pendekatan
yang direkomendasikan jika Anda membangun kernel dengan KernelSU 3.3.0 atau
lebih baru.

### Opsi 2: Terapkan patch kode sumber kernel asli

Jika Anda tidak ingin mengaktifkan `KSU_X86_PATCH_SYSCALL_DISPATCHER`, Anda
dapat terus menggunakan pendekatan patch kernel asli.

Agar KernelSU berfungsi pada kernel yang lebih baru ini, terapkan patch yang
memungkinkan Anda melewati pengerasan syscall khusus ini.

<!-- danger title -->

PERINGATAN KEAMANAN

Dengan menggunakan salah satu dari dua solusi ini, Anda sengaja melewati atau
melemahkan mitigasi yang dirancang untuk melindungi dari kerentanan eksekusi
spekulatif.

Ini membuka kembali permukaan serangan cabang tidak langsung untuk panggilan
sistem. **Jangan gunakan salah satu solusi ini jika Anda menjalankan server
produksi atau sistem yang keamanan side-channel-nya sangat penting.** Pendekatan
ini ditujukan untuk lingkungan pengujian di mana akses root melalui KernelSU
diprioritaskan di atas mitigasi kerentanan perangkat keras khusus ini.

<!-- /danger -->

Pilih dan terapkan patch yang sesuai dengan versi kernel Anda di bawah ini.
Patch ini membuat fitur bernama `X86_FEATURE_INDIRECT_SAFE` dan dapat diaktifkan
menggunakan cmdline kernel `syscall_hardening=off`.
```
Untuk kernel 6.6:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

Untuk kernel 6.12:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

Untuk kernel 6.18:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## Metode mana yang harus saya pilih?

- Jika Anda menggunakan KernelSU 3.3.0 atau lebih baru dan dapat mengubah
  konfigurasi build KernelSU, aktifkan `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
- Jika Anda lebih suka mempertahankan alur kerja patch sisi kernel Anda saat
  ini, terus gunakan patch kode sumber asli di atas.

