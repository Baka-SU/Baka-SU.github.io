---
sidebar: { group: "Perbedaan dengan KernelSU", order: 8 }
description: Bandingkan BakaSU dan KernelSU, termasuk dukungan manajer, kompatibilitas kernel, arsitektur, SUSFS, dan Wear OS.
---

# Ringkasan

## Persamaan {#common}

- BakaSU didasarkan pada [KernelSU](https://github.com/tiann/KernelSU) dan
  mengikuti pembaruan upstream.
- BakaSU bertujuan menyamai perilaku KernelSU pada berbagai versi kernel,
  termasuk cara BakaSU menyalin basis data kebijakan SELinux.
- BakaSU menjaga antarmuka antara kernel dan ruang pengguna (UAPI) tetap stabil
  dan identik dengan KernelSU.

## Perbedaan {#difference}

BakaSU menambahkan fitur-fitur berikut ke KernelSU:

- **[Multimanajer](/difference-with-kernelsu/manager-management/)**: Secara
  default, Anda dapat menggunakan BakaSU Manager bersama KernelSU Manager resmi
  atau KOWSU Manager tanpa menghapus salah satu dari kedua aplikasi tersebut.
- **Tanda tangan manajer yang dapat dikonfigurasi**: Dengan dukungan
  multimanajer diaktifkan, Anda dapat menyimpan satu tanda tangan manajer
  tepercaya tambahan di BakaSU Manager. Pengaturan ini tetap bertahan setelah
  reboot.
- **Dukungan untuk kernel lama**: BakaSU mendukung kernel Linux dari versi 3.4
  hingga rilis mainline terbaru. Pada perangkat lama, Anda perlu
  [mengintegrasikan BakaSU dan membangun kernel sendiri](/guide/build/).
- **Berbagai arsitektur**: BakaSU mendukung ARM32, ARM64, x86-64, dan RISC-V
  64-bit. Setiap mode hook memiliki [persyaratan kernel dan
  arsitektur](/guide/build/#tracepoint-syscall-redirect) tersendiri.
- **[Dukungan SUSFS bawaan](/difference-with-kernelsu/susfs/)**: BakaSU Manager
  menyediakan halaman pengaturan khusus untuk kernel dengan dukungan SUSFS.
  `ksud` menerapkan pengaturan tersebut.
- **Antarmuka manajer dan dukungan Wear OS**: BakaSU Manager menggunakan
  Material 3 Expressive dan memiliki antarmuka terpisah untuk Wear OS. Pada jam
  tangan yang kompatibel, Anda juga dapat menggunakan mode LKM dengan Tracepoint
  Syscall Redirect.
- **WebUI modul**: BakaSU menambahkan [API Wear
  OS](/difference-with-kernelsu/webui/) untuk tata letak jam tangan, penskalaan
  halaman, dan masukan rotary.
