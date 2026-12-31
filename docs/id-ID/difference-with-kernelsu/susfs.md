---
sidebar: { group: "Perbedaan dengan KernelSU", order: 11 }
description: Pelajari bagaimana BakaSU mengintegrasikan SUSFS dan dukungan apa yang dibutuhkan kernel Anda sebelum dapat menggunakan pengaturan SUSFS di manajer.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) adalah kumpulan patch kernel
Linux opsional untuk KernelSU. Fitur ini mengubah cara aplikasi Android melihat
bagian-bagian sistem file, termasuk jalur file, informasi mount, dan metadata
file.

## Apa yang ditambahkan BakaSU {#integration}

BakaSU mengintegrasikan SUSFS ke dalam driver, manajer, dan daemon ruang
pengguna. Pada kernel yang didukung, Anda dapat mengelola SUSFS dari halaman
khusus di **BakaSU Manager**. Daemon (`ksud`) menerapkan pengaturan Anda ke
kernel.

Kernel yang menentukan fitur mana yang tersedia. Dua perangkat yang menjalankan
versi BakaSU Manager yang sama dapat mendukung opsi yang berbeda jika kernelnya
dibangun secara berbeda.

## Persyaratan kernel {#requirements}

**Memasang atau memperbarui BakaSU Manager saja tidak menambahkan SUSFS ke
kernel Anda.** Jika Anda menggunakan kernel siap pakai, periksa catatan rilisnya
untuk dukungan SUSFS secara eksplisit. Build yang mendukung BakaSU belum tentu
menyertakan SUSFS.

Bagi pengelola kernel, BakaSU menyediakan **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) sebagai alternatif Tracepoint Syscall Redirect dan hook
manual. Ketiga mode ini saling eksklusif. Mode SUSFS juga memerlukan patch sisi
kernel yang sesuai. Lihat [bagian SUSFS pada panduan build](/guide/build/#susfs)
untuk kompatibilitas kernel dan petunjuk build.

<!-- warning title -->

Kernel Non-GKI

SUSFS upstream tidak lagi mendukung kernel non-GKI. Dukungan BakaSU untuk kernel
lama bukan berarti SUSFS tersedia pada kernel tersebut.

<!-- /warning -->
