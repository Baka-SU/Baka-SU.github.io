---
sidebar: { group: KernelSU, order: 5 }
description: Persamaan dan perbedaan antara modul KernelSU dan Magisk, mencakup format modul bersama, skrip boot, dan perilaku khusus KernelSU.
---

# Perbedaan dengan Magisk {#title}

Modul KernelSU dan Magisk berbagi format yang sama, tetapi kedua sistem
menangani instalasi, mounting, dan startup secara berbeda. Jika Anda ingin modul
Anda berfungsi di keduanya, perhatikan perbedaan berikut.

## Persamaan {#similarities}

- **Format modul**: Keduanya mengemas modul sebagai file ZIP dengan tata letak
  yang hampir identik.
- **Direktori instalasi**: Keduanya memasang modul di `/data/adb/modules`.
- **Modifikasi systemless**: Keduanya memungkinkan modul mengubah file yang
  terlihat di bawah `/system` tanpa memodifikasi partisi itu sendiri.
- `post-fs-data.sh` berjalan pada tahap yang sama dan berperilaku sama di kedua
  sistem.
- `service.sh` juga berjalan pada tahap yang sama dan berperilaku sama di kedua
  sistem.
- Keduanya menggunakan format `system.prop` yang sama.
- Keduanya menggunakan format `sepolicy.rule` yang sama.
- **BusyBox**: Keduanya menjalankan skrip dalam mode standalone BusyBox.

## Perbedaan {#differences}

Untuk mengetahui sistem mana yang menjalankan modul Anda, periksa variabel
lingkungan `KSU`. KernelSU menetapkannya ke `true` dalam skrip modul, termasuk
`customize.sh`, `post-fs-data.sh`, dan `service.sh`.

1. KernelSU tidak mendukung pemasangan modul dalam mode recovery.
2. KernelSU tidak menyertakan Zygisk, tetapi Anda dapat menjalankan modul Zygisk
   dengan [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Mounting modul**: Magisk menangani mounting secara internal. KernelSU
   mendelegasikannya ke [metamodul](/kernelsu/metamodule). Untuk me-mount file
   modul, pasang metamodul seperti `meta-overlayfs`.
4. KernelSU menyediakan BusyBox di `/data/adb/ksu/bin/busybox`, sedangkan Magisk
   menggunakan `/data/adb/magisk/busybox`. **Lokasi BusyBox KernelSU merupakan
   detail implementasi dan dapat berubah.**
5. KernelSU menjalankan `boot-completed.sh` setelah Android selesai melakukan
   boot.
6. KernelSU menjalankan `post-mount.sh` setelah selesai me-mount modul.
7. KernelSU menjalankan `emulated-soft-reboot.sh` sebelum menghentikan layanan
   ruang pengguna selama [soft reboot](/kernelsu/module#soft-reboot).
8. KernelSU mendukung [injeksi initrc](/kernelsu/module#initrc-injection). Modul
   dapat mendaftarkan layanan Android, mendefinisikan pemicu properti, dan
   menjalankan aksi init Android lainnya tanpa memodifikasi partisi sistem.
9. KernelSU menambahkan [tahap preinit](/kernelsu/module#preinit) yang berjalan
   **sebelum Android memuat kebijakan SELinux dan sebelum `init` mengurai
   `init.rc`**. Pada tahap ini, modul dapat memuat modul kernel, menjalankan
   program yang ditautkan secara statis, atau menulis ke `procfs` dan `sysfs`.
