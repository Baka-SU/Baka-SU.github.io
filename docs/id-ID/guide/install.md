---
description: "Pilih APK BakaSU Manager yang tepat untuk perangkat Anda, bandingkan metode instalasi LKM dan AnyKernel3, serta pelajari cara menambal boot.img secara manual."
sidebar: { "label": "Instalasi", "order": 0, "group": "Memulai", "collapsed": false }
---

# Memasang BakaSU {#install}

<!-- tip -->

Kami menganggap Anda sudah memiliki keterampilan dasar flashing firmware dan
pengetahuan pemulihan dari brick, sehingga bagian dokumentasi ini tidak akan
terlalu terperinci.

<!-- /tip -->

## Dapatkan Manajer {#Get-manager}

Versi Manajer Rilis terbaru: [![Rilis
terbaru](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

Selain itu, Anda dapat memperoleh manajer yang sedang dikembangkan melalui
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
atau
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link memungkinkan pengunduhan file tanpa masuk ke akun GitHub.)

<!-- /tip -->

<!-- warning -->

Kecuali branch **main**, semua branch lainnya adalah branch pengujian. Kecuali
diminta, harap jangan memberikan umpan balik apa pun saat menggunakan
branch-branch tersebut.

<!-- /warning -->

### File Manajer {#manager-files}

Artefak rilis BakaSU saat ini memiliki beberapa keterangan pada nama filenya
sebagai berikut:

- `arm64` (tanpa `wear`) direkomendasikan untuk **sebagian besar perangkat**.
- `-wear` adalah manajer untuk perangkat yang dapat dipakai (Wear OS). Jangan
  gunakan versi `-wear` untuk perangkat non-wearable.
- `universal` adalah APK universal yang kompatibel dengan semua arsitektur yang
  didukung. Namun, ukuran filenya jauh lebih besar daripada build khusus
  arsitektur, sehingga mengunduh APK yang sesuai dengan arsitektur perangkat
  Anda lebih disarankan.

## Instalasi {#Installation}

BakaSU menyediakan dua metode instalasi berikut:

### Instalasi LKM {#LKM}

<!-- tip -->

Bagian ini telah dipindahkan ke [halaman ini](./install/gki.md#lkm).

<!-- /tip -->

### Instalasi Kernel GKI2/GKI1/Non-GKI (AnyKernel3) {#builtin}

Meskipun BakaSU Manager memiliki metode instalasi `AnyKernel3` bawaan, opsi ini
tidak akan ditampilkan jika Manajer **TIDAK** memiliki akses ROOT. Anda mungkin
perlu melakukan langkah-langkah berikut untuk mengaktifkannya

1. Flash AnyKernel3 setelah instalasi LKM untuk memberikan akses root.

2. Menggunakan `magiskboot` untuk menambal boot.img secara manual.

#### Tambal boot.img secara manual {#manual-patch-boot}

<!-- info title -->

Catatan

Bagian ini diambil dari [Dokumentasi resmi KernelSU](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

Build resmi `magiskboot` hanya dapat berjalan di perangkat Android; jika Anda
ingin menjalankannya di PC, Anda dapat mencoba opsi kedua.

##### Persiapan

1. Dapatkan `boot.img` stok perangkat Anda. Anda dapat memperolehnya dari
   produsen perangkat Anda. Anda mungkin memerlukan
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Bongkar paket AnyKernel3 dan ambil file `Image`, yaitu file kernel KernelSU.

##### Menggunakan magiskboot di perangkat Android {#using-magiskboot-on-Android-devices}

1. Unduh Magisk terbaru dari [GitHub
   Releases](https://github.com/topjohnwu/Magisk/releases).
2. Ganti nama `Magisk-*(version).apk` menjadi `Magisk-*.zip` lalu ekstrak.
3. Kirim `Magisk-*/lib/arm64-v8a/libmagiskboot.so` ke perangkat Anda melalui
   ADB:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Kirim boot.img stok dan Image dari AnyKernel3 ke perangkat Anda.
5. Masuk ke shell ADB, jalankan `cd /data/local/tmp/` untuk membuka direktori
   tersebut, lalu `chmod +x magiskboot`
6. Masuk ke shell ADB, jalankan `cd /data/local/tmp/`, lalu eksekusi
   `./magiskboot unpack boot.img` untuk membongkar `boot.img`; Anda akan
   mendapatkan file `kernel`, yaitu kernel stok Anda.
7. Ganti `kernel` dengan `Image` dengan menjalankan perintah:
   `mv -f Image kernel`.
8. Jalankan `./magiskboot repack boot.img` untuk mengemas ulang image boot, dan
   Anda akan mendapatkan file `new-boot.img`; flash file ini ke perangkat
   melalui fastboot.

##### Menggunakan magiskboot di PC Windows/macOS/Linux {#using-magiskboot-on-PC}

1. Unduh biner `magiskboot` yang sesuai untuk OS Anda dari
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Siapkan `boot.img` stok dan `Image` di PC Anda.
3. Jalankan `chmod +x magiskboot`.
4. Masuk ke direktori yang sesuai, eksekusi `./magiskboot unpack boot.img` untuk
   membongkar `boot.img`; Anda akan mendapatkan file `kernel`, yaitu kernel stok
   Anda.
5. Ganti `kernel` dengan `Image` dengan menjalankan perintah:
   `mv -f Image kernel`.
6. Jalankan `./magiskboot repack boot.img` untuk mengemas ulang image boot, dan
   Anda akan mendapatkan file `new-boot.img`; flash file ini ke perangkat
   melalui fastboot.

<!-- info -->

`magiskboot` resmi dapat berjalan dengan normal di lingkungan `Linux`; jika Anda
pengguna Linux, Anda dapat menggunakan build resmi.

<!-- /info -->
