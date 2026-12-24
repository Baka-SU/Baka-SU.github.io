---
sidebar: { group: KernelSU, order: 5 }
description: Similarities and differences between KernelSU and Magisk modules, covering the shared module format, boot scripts, and KernelSU-specific behavior.
---

# Perbedaan dengan Magisk {#title}

Meskipun ada banyak kesamaan antara modul KernelSU dan modul Magisk, pasti ada
beberapa perbedaan karena mekanisme implementasinya yang sangat berbeda. Jika
Anda ingin modul Anda berjalan di Magisk dan KernelSU, Anda harus memahami
perbedaan ini.

## Kesamaan {#similarities}

- Format file modul: keduanya menggunakan format zip untuk mengatur modul, dan
  format modulnya hampir sama
- Direktori pemasangan modul: keduanya terletak di `/data/adb/modules`
- Tanpa sistem: keduanya mendukung modifikasi / sistem dengan cara tanpa sistem
  melalui modul
- post-fs-data.sh: waktu eksekusi dan semantiknya persis sama
- service.sh: waktu eksekusi dan semantiknya persis sama
- system.prop: sepenuhnya sama
- sepolicy.rule: sama persis
- BusyBox: skrip dijalankan di BusyBox dengan "mode mandiri" diaktifkan di kedua
  kasus

## Perbedaan {#differences}

Sebelum memahami perbedaannya, Anda perlu mengetahui cara membedakan apakah
modul Anda berjalan di KernelSU atau Magisk. Anda dapat menggunakan variabel
lingkungan `KSU` untuk membedakannya di semua tempat di mana Anda dapat
menjalankan skrip modul (`customize.sh`, `post-fs-data.sh`, `service.sh`). Di
KernelSU, variabel lingkungan ini akan disetel ke `true`.

1. Modul KernelSU tidak dapat diinstal dalam mode Pemulihan.
2. Modul KernelSU tidak memiliki dukungan bawaan untuk Zygisk (tetapi Anda dapat
   menggunakan modul Zygisk melalui
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. Metode untuk mengganti atau menghapus file dalam modul KernelSU sama sekali
   berbeda dari Magisk. KernelSU tidak mendukung metode `.replace`. Sebagai
   gantinya, Anda perlu membuat file dengan nama yang sama dengan
   `mknod filename c 0 0` untuk menghapus file terkait.
4. Direktori untuk BusyBox berbeda. BusyBox bawaan di KernelSU terletak di
   `/data/adb/ksu/bin/busybox`, sedangkan di Magisk terletak di
   `/data/adb/magisk/busybox`. **Perhatikan bahwa ini adalah perilaku internal
   KernelSU dan dapat berubah di masa mendatang!**
5. KernelSU tidak mendukung file `.replace`; namun, KernelSU mendukung variabel
   `REMOVE` dan `REPLACE` untuk menghapus atau mengganti file dan folder.
6. KernelSU runs `post-mount.sh` after it finishes mounting modules.
7. KernelSU runs `emulated-soft-reboot.sh` before stopping userspace services
   during a [soft reboot](/kernelsu/module#soft-reboot).
8. KernelSU supports [initrc injection](/kernelsu/module#initrc-injection).
   Modules can register Android services, define property triggers, and run
   other Android init actions without modifying the system partition.
9. KernelSU adds a [preinit stage](/kernelsu/module#preinit) that runs **before
   Android loads the SELinux policy and before `init` parses `init.rc`**. At
   this stage, modules can load kernel modules, run statically linked programs,
   or write to `procfs` and `sysfs`.
