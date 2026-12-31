---
sidebar: { "label": "Membangun Kernel BakaSU", "order": 10, "group": "Memulai", "collapsed": true }
description: Cara mengintegrasikan BakaSU ke dalam kernel Anda.
---

# Cara mengintegrasikan BakaSU {#introduction}

<!-- info -->

Dokumen ini diadaptasi dari [Dokumentasi Resmi KernelSU](https://kernelsu.org).

<!-- /info -->

BakaSU dapat diintegrasikan ke dalam kernel GKI dan non-GKI. Saat ini BakaSU
mendukung kernel hingga <mark>**versi 3.4**</mark> ke atas dan secara teoretis
mungkin mendukung versi yang lebih lama.

Karena **fragmentasi** kernel non-GKI, kami tidak memiliki cara universal untuk
membangunnya; oleh karena itu, kami tidak dapat menyediakan boot.img untuk
non-GKI. Namun, Anda dapat membangun sendiri kernel dengan BakaSU yang
terintegrasi.

Pertama, Anda harus dapat membangun kernel yang dapat di-boot dari kode sumber
kernel. Jika kernel tidak bersifat open source, maka akan sulit menjalankan
BakaSU di perangkat Anda.

Jika Anda dapat membangun kernel yang dapat di-boot, Anda dapat menambahkan
BakaSU ke dalam kernel Anda dengan mengikuti panduan ini.

## Bangun kernel pertama Anda {#build-first-kernel}

<!-- warning -->

Bagian ini hanya berlaku untuk perangkat GKI.

<!-- /warning -->

### Sinkronkan kode sumber kernel {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

File `<kernel_manifest.xml>` adalah manifes yang mengidentifikasi suatu build
secara unik, sehingga memungkinkan Anda membuatnya dapat direproduksi. Untuk
melakukan ini, Anda harus mengunduh file manifes dari [build rilis
GKI](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Mulai membangun {#start-building}

Silakan periksa [Membangun
kernel](https://source.android.com/docs/setup/build/building-kernels) terlebih
dahulu.

Misalnya, untuk membangun image kernel `aarch64`:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Jangan lupa menambahkan flag `LTO=thin`; jika tidak, build dapat gagal
jika komputer Anda memiliki memori kurang dari 24 GB.</mark>

<!-- tip -->

Mulai Android 13, kernel dibangun dengan `bazel`:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Bangun kernel dengan BakaSU terintegrasi {#build-kernel-with-bakasu}

Pertama, tambahkan BakaSU ke pohon kode sumber kernel Anda:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Pilih **satu** dari mode hook berikut untuk mengintegrasikan BakaSU ke dalam
kernel Anda:

<!-- danger -->

Ketiga mode hook saling eksklusif. Jangan mengaktifkan lebih dari satu.

<!-- /danger -->

### Mode hook {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Ini adalah mode hook default BakaSU. KernelSU upstream memperkenalkan perubahan
ini pada [22 Maret
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
dan telah menggunakannya secara default sejak
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). Mode ini
menggunakan tracepoint GKI untuk mengalihkan panggilan sistem, sehingga Anda
tidak perlu menyisipkan hook ke kode sumber kernel secara manual.

Mode ini dijamin kompatibel hanya dengan **kernel GKI 2.0 yang menjalankan Linux
5.10 atau lebih baru** pada `arm64-v8a` atau `x86_64`. Versi kernel saja tidak
cukup. Untuk kernel non-GKI, GKI 1.0, atau ARM 32-bit, gunakan hook manual yang
dijelaskan di bawah.

Aktifkan opsi-opsi ini di `defconfig` perangkat Anda:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Hook manual {#manual-hook}

Aktifkan opsi-opsi ini di `defconfig` perangkat Anda:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Lalu tambahkan [hook BakaSU](manual-integrate.md) ke kernel Anda dan bangun
ulang.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS **tidak lagi didukung** untuk kernel non-GKI. Jika Anda ingin menggunakan
SUSFS pada kernel non-GKI, porting balik patch secara manual dari branch
`gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

Bagian kode kernel SUSFS milik BakaSU **diperbarui dari repositori SUSFS**. Jika
Anda mengalami kesalahan build atau masalah boot, harap PERIKSA log pembaruan
repositori SUSFS TERLEBIH DAHULU.

Jika Anda yakin bahwa kode kernel SUSFS milik BakaSU belum diperbarui, harap
laporkan masalah ini ke BakaSU.

<!-- /danger -->

Aktifkan opsi-opsi ini di `defconfig` perangkat Anda:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Kemudian, di [repositori SUSFS](https://gitlab.com/simonpunk/susfs4ksu), pilih
branch yang sesuai dengan versi kernel Anda dan terapkan **patch sisi kernel**
sesuai petunjuk; setelah melakukan perubahan, bangun ulang kernel.
