---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Panduan mengembangkan modul KernelSU, termasuk tata letak modul, module.prop, pemasang customize.sh, skrip boot, soft reboot, dan mode late-load.
---

# Panduan module

KernelSU menyediakan mekanisme modul yang mencapai efek memodifikasi direktori
sistem dengan tetap menjaga integritas partisi sistem. Mekanisme ini umumnya
dikenal sebagai "tanpa sistem".

Mekanisme modul KernelSU hampir sama dengan Magisk. Jika Anda terbiasa dengan
pengembangan modul Magisk, mengembangkan modul KernelSU sangat mirip. Anda dapat
melewati pengenalan modul di bawah ini dan hanya perlu membaca
[difference-with-magisk](/kernelsu/difference-with-magisk).

<!-- warning title -->

METAMODULE HANYA DIPERLUKAN UNTUK MODIFIKASI FILE SISTEM

KernelSU menggunakan arsitektur [metamodule](/kernelsu/metamodule) untuk
me-mount direktori `system`. **Hanya jika modul Anda perlu memodifikasi file
`/system`** (melalui direktori `system`) Anda perlu menginstal metamodule
(seperti [meta-overlayfs](https://github.com/tiann/KernelSU/releases)). Fitur
modul lainnya seperti skrip, aturan sepolicy, dan system.prop bekerja tanpa
metamodule.

<!-- /warning -->

## WebUI

Modul KernelSU mendukung tampilan antarmuka dan interaksi dengan pengguna. Lihat
[WebUI documentation](/kernelsu/module-webui) untuk detailnya.

## Konfigurasi Modul

KernelSU menyediakan sistem konfigurasi bawaan yang memungkinkan modul menyimpan
pengaturan key-value persisten atau sementara. Untuk detail lebih lanjut, lihat
[dokumentasi Konfigurasi Modul](/kernelsu/module-config).

## Skrip Sekali Jalan

ZIP modul juga dapat berupa skrip sekali jalan yang dijalankan satu kali oleh
manajer KernelSU alih-alih dipasang. Untuk detail lebih lanjut, lihat
[dokumentasi Skrip Sekali Jalan](/kernelsu/module-script).

## Busybox

KernelSU dikirimkan dengan fitur biner BusyBox yang lengkap (termasuk dukungan
penuh SELinux). Eksekusi terletak di `/data/adb/ksu/bin/busybox`. BusyBox
KernelSU mendukung "Mode Shell Standalone Shell" yang dapat dialihkan waktu
proses. Apa yang dimaksud dengan mode mandiri ini adalah bahwa ketika dijalankan
di shell `ash` dari BusyBox, setiap perintah akan langsung menggunakan applet di
dalam BusyBox, terlepas dari apa yang ditetapkan sebagai `PATH`. Misalnya,
perintah seperti `ls`, `rm`, `chmod` **TIDAK** akan menggunakan apa yang ada di
`PATH` (dalam kasus Android secara default akan menjadi `/system/bin/ls`,
` /system/bin/rm`, dan `/system/bin/chmod` masing-masing), tetapi akan langsung
memanggil applet BusyBox internal. Ini memastikan bahwa skrip selalu berjalan di
lingkungan yang dapat diprediksi dan selalu memiliki rangkaian perintah lengkap,
apa pun versi Android yang menjalankannya. Untuk memaksa perintah _not_
menggunakan BusyBox, Anda harus memanggil yang dapat dieksekusi dengan path
lengkap.

Setiap skrip shell tunggal yang berjalan dalam konteks KernelSU akan dieksekusi
di shell `ash` BusyBox dengan mode mandiri diaktifkan. Untuk apa yang relevan
dengan pengembang pihak ke-3, ini termasuk semua skrip boot dan skrip instalasi
modul.

Bagi yang ingin menggunakan fitur “Standalone Mode” ini di luar KernelSU, ada 2
cara untuk mengaktifkannya:

1. Tetapkan variabel lingkungan `ASH_STANDALONE` ke `1`<br>Contoh:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Beralih dengan opsi baris
   perintah:<br>`/data/adb/ksu/bin/busybox sh -o mandiri <script>`

Untuk memastikan semua shell `sh` selanjutnya dijalankan juga dalam mode
mandiri, opsi 1 adalah metode yang lebih disukai (dan inilah yang digunakan
secara internal oleh KernelSU dan manajer KernelSU) karena variabel lingkungan
diwariskan ke proses anak.

<!-- tip title -->

perbedaan dengan Magisk

BusyBox di KernelSU kini menggunakan berkas biner yang dikompilasi langsung dari
proyek Magisk. **Terima kasih, Magisk!** Karena keduanya identik, Anda tidak
perlu mengkhawatirkan kompatibilitas skrip BusyBox antara Magisk dan KernelSU.

<!-- /tip -->

## KernelSU module

Modul KernelSU adalah folder yang ditempatkan di `/data/adb/modules` dengan
struktur di bawah ini:

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  <--- The folder is named with the ID of the module
│   │
│   │      *** Module Identity ***
│   │
│   ├── module.prop         <--- This file stores the metadata of the module
│   │
│   │      *** Main Contents ***
│   │
│   ├── system              <--- This folder will be mounted if skip_mount does not exist
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** Status Flags ***
│   │
│   ├── skip_mount          <--- If exists, KernelSU will NOT mount your system folder
│   ├── disable             <--- If exists, the module will be disabled
│   ├── remove              <--- If exists, the module will be removed next reboot
│   │
│   │      *** Optional Files ***
│   │
│   ├── post-fs-data.sh     <--- This script will be executed in post-fs-data
│   ├── service.sh          <--- This script will be executed in late_start service
|   ├── uninstall.sh        <--- This script will be executed when KernelSU removes your module
│   ├── system.prop         <--- Properties in this file will be loaded as system properties by resetprop
│   ├── sepolicy.rule       <--- Additional custom sepolicy rules
│   ├── initrc/             <--- File .rc di direktori ini akan disuntikkan ke init.rc saat boot
│   │   ├── myservice.rc
│   │   └── ...
│   │
│   │      *** Auto Generated, DO NOT MANUALLY CREATE OR MODIFY ***
│   │
│   ├── vendor              <--- A symlink to $MODID/system/vendor
│   ├── product             <--- A symlink to $MODID/system/product
│   ├── system_ext          <--- A symlink to $MODID/system/system_ext
│   │
│   │      *** Any additional files / folders are allowed ***
│   │
│   ├── ...
│   └── ...
|
├── another_module
│   ├── .
│   └── .
├── .
├── .
```

<!-- tip title -->

perbedaan dengan Magisk

KernelSU tidak memiliki dukungan bawaan untuk Zygisk, jadi tidak ada konten
terkait Zygisk dalam modul. Namun, Anda dapat menggunakan
[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) untuk mendukung modul
Zygisk. Dalam hal ini, konten modul Zygisk identik dengan yang didukung oleh
Magisk.

<!-- /tip -->

### module.prop

module.prop adalah file konfigurasi untuk sebuah modul. Di KernelSU, jika modul
tidak berisi file ini, maka tidak akan dikenali sebagai modul. Format file ini
adalah sebagai berikut:

```txt
id=<string>
name=<string>
version=<string>
versioncode=<int>
author=<string>
description=<string>
updateJson=<url> (opsional)
actionIcon=<path> (opsional)
webuiIcon=<path> (opsional)
```

- `id` harus cocok dengan ekspresi reguler ini: `^[a-zA-Z][a-zA-Z0-9._-]+$`<br>
  contoh: ✓ `a_module`, ✓ `a.module`, ✓ `module-101`, ✗ `a module`, ✗
  `1_module`, ✗ `-a-module`<br> Ini adalah **pengidentifikasi unik** modul Anda.
  Anda tidak boleh mengubahnya setelah dipublikasikan.
- `versionCode` harus berupa **integer**. Ini digunakan untuk membandingkan
  versi.
- Lainnya yang tidak disebutkan di atas dapat berupa string **satu baris**.
- Pastikan untuk menggunakan tipe jeda baris `UNIX (LF)` dan bukan
  `Windows (CR+LF)` atau `Macintosh (CR)`.
- `actionIcon` dan `webuiIcon` adalah path ikon opsional yang digunakan sebagai
  ikon default untuk pintasan aksi modul dan pintasan WebUI modul di aplikasi
  pengelola. Path ini harus relatif terhadap direktori root modul. Contohnya,
  `actionIcon=icon/icon.png` akan dipetakan ke `<MODDIR>/icon/icon.png`.

<!-- tip title -->

DESKRIPSI DINAMIS

Field `description` dapat diganti secara dinamis saat runtime menggunakan sistem
konfigurasi modul. Lihat [Mengganti Deskripsi
Modul](/kernelsu/module-config#overriding-module-description) untuk detailnya.

<!-- /tip -->

### Shell skrip

Harap baca bagian [Boot Scripts](#boot-scripts) untuk memahami perbedaan antara
`post-fs-data.sh` dan `service.sh`. Untuk sebagian besar pengembang modul,
`service.sh` sudah cukup baik jika Anda hanya perlu menjalankan skrip boot.

Di semua skrip modul Anda, harap gunakan `MODDIR=${0%/*}` untuk mendapatkan
jalur direktori dasar modul Anda; lakukan **TIDAK** hardcode jalur modul Anda
dalam skrip.

<!-- tip title -->

perbedaan dengan Magisk

Anda dapat menggunakan variabel lingkungan KSU untuk menentukan apakah skrip
berjalan di KernelSU atau Magisk. Jika berjalan di KernelSU, nilai ini akan
disetel ke true.

<!-- /tip -->

<!-- tip title -->

PERBEDAAN DENGAN KERNELSU

Anda dapat menggunakan variabel lingkungan `BAKASU` untuk menentukan apakah
skrip berjalan di BakaSU. Jika berjalan di BakaSU, nilainya akan diatur ke
`true`.

<!-- /tip -->

### Direktori `system`

Isi direktori ini akan dihamparkan di atas partisi sistem /sistem setelah sistem
di-boot. Ini berarti bahwa:

1. File dengan nama yang sama dengan yang ada di direktori terkait di sistem
   akan ditimpa oleh file di direktori ini.
2. Folder dengan nama yang sama dengan yang ada di direktori terkait di sistem
   akan digabungkan dengan folder di direktori ini.

PERSYARATAN METAMODULE

Direktori `system` hanya di-mount jika Anda telah menginstal metamodule yang
menyediakan fungsionalitas mounting (seperti `meta-overlayfs`). Metamodule
menangani bagaimana modul di-mount. Lihat [Panduan Metamodule]{1} untuk
informasi lebih lanjut.

```sh
HAPUS = "
/sistem/aplikasi/YouTube
/system/app/Bloatware
"
```

Jika Anda ingin menghapus file atau folder di direktori sistem asli, Anda perlu
membuat file dengan nama yang sama dengan file/folder di direktori modul
menggunakan `mknod filename c 0 0`. Dengan cara ini, sistem overlayfs akan
secara otomatis "memutihkan" file ini seolah-olah telah dihapus (partisi /
sistem sebenarnya tidak diubah).

Anda juga dapat mendeklarasikan variabel bernama `REMOVE` yang berisi daftar
direktori di `customize.sh` untuk menjalankan operasi penghapusan, dan KernelSU
akan secara otomatis mengeksekusi `mknod <TARGET> c 0 0` di direktori modul yang
sesuai. Misalnya:

Daftar di atas akan mengeksekusi `mknod $MODPATH/system/app/YouTuBe c 0 0` dan
`mknod $MODPATH/system/app/Bloatware c 0 0`; dan `/system/app/YouTube` dan
`/system/app/Bloatware` akan dihapus setelah modul berlaku.

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Jika Anda ingin mengganti direktori di sistem, Anda perlu membuat direktori
dengan jalur yang sama di direktori modul Anda, lalu atur atribut
`setfattr -n trusted.overlay.opaque -v y <TARGET>` untuk direktori ini. Dengan
cara ini, sistem overlayfs akan secara otomatis mengganti direktori terkait di
sistem (tanpa mengubah partisi /sistem).

<!-- tip title -->

Anda dapat mendeklarasikan variabel bernama `REPLACE` di file `customize.sh`
Anda, yang menyertakan daftar direktori yang akan diganti, dan KernelSU akan
secara otomatis melakukan operasi yang sesuai di direktori modul Anda. Misalnya:

REPLACE=" /system/app/YouTube /system/app/Bloatware "

<!-- /tip -->

Daftar ini akan secara otomatis membuat direktori `$MODPATH/system/app/YouTube`
dan `$MODPATH/system/app/Bloatware`, lalu jalankan
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/ YouTube` dan
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware`. Setelah
modul berlaku, `/system/app/YouTube` dan `/system/app/Bloatware` akan diganti
dengan direktori kosong.

### system.prop

File ini mengikuti format yang sama dengan `build.prop`. Setiap baris terdiri
dari `[kunci]=[nilai]`.

### sepolicy.rule

Jika modul Anda memerlukan beberapa tambalan sepolicy tambahan, harap tambahkan
aturan tersebut ke dalam file ini. Setiap baris dalam file ini akan diperlakukan
sebagai pernyataan kebijakan.

### Injeksi initrc {#initrc-injection}

KernelSU menyediakan mekanisme untuk menyuntikkan arahan Android Init RC kustom
ke dalam `init.rc` sistem. Hal ini memungkinkan modul untuk mendaftarkan layanan
Android kustom, mengatur pemicu properti, atau melakukan tindakan bahasa Init
lainnya tanpa memodifikasi partisi sistem.

Selama boot, modul kernel KernelSU mencegat panggilan sistem `read()` dan
`fstat()`. Saat proses init Android membaca `/system/etc/init/hw/init.rc`,
KernelSU secara transparan menambahkan konten RC kustom ke bagian akhir file.
Proses init menguraikan arahan yang disuntikkan ini sama seperti konten init.rc
asli.

Di sisi userspace, ksud menggabungkan semua file `.rc` dari modul yang
diaktifkan menjadi satu file `modules.rc`, yang disimpan di partisi `/metadata`.
File ini secara otomatis dibuat ulang setiap kali status modul berubah
(diinstal, diaktifkan, dinonaktifkan, dihapus, dll.).

#### File initrc modul

Buat subdirektori `initrc/` di direktori modul Anda dan letakkan file `.rc` Anda
di sana:

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- File harus memiliki ekstensi `.rc`.
- Selama modul diaktifkan, semua file `.rc` di direktori `initrc/` akan
  disertakan (izin eksekusi tidak diperlukan).
- File diproses dalam **urutan abjad nama file** di dalam direktori, dan modul
  diproses dalam **urutan abjad ID modul**.

<!-- /tip -->

#### File initrc umum

Selain file RC tingkat modul, Anda dapat menempatkan file `.rc` di direktori
global:

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

File initrc umum memerlukan izin eksekusi

Tidak seperti direktori `initrc/` modul, file di `/data/adb/initrc.d/` **harus
memiliki izin eksekusi** untuk disertakan. File `.rc` yang tidak dapat
dieksekusi akan dilewati secara diam-diam.

<!-- /warning -->

File `initrc.d/` umum diproses sebelum file RC modul apa pun.

#### Contoh

Berikut adalah contoh file `.rc` yang mendaftarkan layanan Android kustom:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Jika file ini ditempatkan di `/data/adb/modules/mymodule/initrc/myservice.rc`,
itu akan mendaftarkan layanan bernama `myservice` saat boot dan memulainya
ketika `sys.boot_completed=1` tercapai.

#### Penyegaran Manual

Anda dapat memicu pembuatan ulang `modules.rc` secara manual dengan perintah
berikut (perubahan berlaku pada boot berikutnya):

```sh
ksud initrc refresh
```

<!-- tip -->

- Injeksi initrc terjadi sangat awal dalam proses boot (saat init membaca
  init.rc), **sebelum** post-fs-data dan skrip modul apa pun dieksekusi.
- Konten RC yang disuntikkan diperlakukan oleh init sebagai bagian dari init.rc
  asli, mendukung semua sintaks bahasa Android Init (definisi layanan, pemicu,
  pengaturan properti, dll.).
- Injeksi initrc **tidak tersedia** dalam **mode late-load**, karena hook
  panggilan sistem tidak diinstal dalam mode tersebut.
- Injeksi RC modul dapat dinonaktifkan dengan meneruskan parameter
  `--no-custom-rc` saat menambal gambar dengan ksud.

<!-- /tip -->

### preinit {#preinit}

Modul dapat menjalankan beberapa aksi **sebelum kebijakan SELinux dimuat dan
sebelum init.rc diurai**, misalnya untuk memuat modul kernel, menjalankan
program statis, atau menulis ke procfs/sysfs. Letakkan aksi-aksi tersebut di
direktori `preinit/` yang dijelaskan oleh `preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud menyalin seluruh direktori `preinit/` dari setiap modul yang diaktifkan ke
partisi `/metadata`. Pada boot berikutnya, runner yang tertanam dalam modul
kernel KernelSU menjalankan aksi-aksi tersebut saat init tahap pertama beralih
ke `/system/bin/init selinux_setup`. Pada titik ini `/metadata`, `/system`, dan
`/vendor` sudah di-mount dan `/proc`, `/sys`, serta `/dev` tersedia, tetapi
belum ada kebijakan, belum ada layanan properti, dan belum ada ueventd. Modul
diproses dalam urutan alfabetis berdasarkan ID modul.

#### preinit.conf

Satu aksi per baris. Baris yang dimulai dengan `#` dan baris kosong diabaikan.
Argumen dipisahkan oleh spasi; gunakan tanda kutip ganda untuk mempertahankan
spasi dalam argumen dan `\"` / `\\` untuk tanda kutip atau garis miring terbalik
literal. Variabel **tidak** diekspansi. Jalur relatif dihitung relatif terhadap
direktori preinit modul. Setiap baris paling panjang 4 KB dan file paling besar
64 KB.

| Aksi     | Sintaks                           | Keterangan                                                                                                                                                                                                                                                                                      |
| -------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | Memuat modul kernel. Simbol yang tidak terdefinisi dicari di kallsyms kernel dan diikat sebelum `init_module`, sehingga modul dapat menggunakan simbol yang tidak diekspor; modul yang tidak memerlukan pengikatan semacam itu dimuat dengan `finit_module`. Parameter digabungkan dengan spasi |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Menjalankan program dan menunggunya. Status keluar bukan nol berarti gagal. Program dihentikan paksa setelah 5000 ms secara default                                                                                                                                                             |
| `write`  | `write <path> <content>`          | Menulis `content` ke file yang sudah ada, tanpa baris baru di akhir. Ditujukan untuk procfs/sysfs                                                                                                                                                                                               |

Tambahkan `?` pada aksi untuk mengabaikan kegagalannya. Aksi lain yang gagal
akan menghentikan sisa modul **ini**; modul berikutnya tetap berjalan.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Program yang dijalankan oleh `exec` berjalan sebagai root dengan kapabilitas
penuh dan tanpa pembatasan SELinux. Direktori kerjanya adalah direktori preinit
modul, stdin-nya `/dev/null`, dan stdout/stderr diteruskan ke log kernel baris
demi baris dengan prefiks `ksu_preinit[<MODID>]:`. Lingkungannya hanya berisi
`KSU=true`, `KSU_PREINIT=1`, `MODID`, `PREINIT_DIR`, dan
`PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

KETERBATASAN

- Tidak ada shell: hanya program yang **ditautkan secara statis** yang dapat
  bekerja, `/apex` belum di-mount.
- `/dev` hanya berisi node yang dibuat oleh init tahap pertama; ueventd tidak
  berjalan.
- Pemuat firmware tidak memiliki fallback ruang pengguna, firmware harus dapat
  dimuat langsung dari `/vendor/firmware` dan jalur serupa.
- Properti tidak dapat dibaca maupun ditetapkan.
- Hanya modul vendor tahap pertama yang dimuat. File `.ko` yang bergantung pada
  simbol dari vendor_dlkm (dimuat pada tahap kedua) gagal dimuat.
- Tidak boleh ada yang tetap berjalan: semua proses yang tersisa saat preinit
  berakhir akan dihentikan paksa. Seluruh tahap preinit dibatasi hingga 30
  detik.
- Perubahan berlaku pada **boot berikutnya**; hot install tidak menjalankan
  preinit.
- Direktori dan `preinit.conf` (serta file `.ko` / program yang digunakan) harus
  dimiliki oleh root dan tidak dapat ditulis oleh grup atau pengguna lain. ksud
  menangani hal ini saat menyalin.
- ksud mempertahankan bit izin setiap file (tanpa izin tulis untuk
  grup/lainnya). Pemasang menetapkan file modul ke `0644`, sehingga program yang
  dijalankan oleh `exec` memerlukan `set_perm $MODPATH/preinit/bin/xxx 0 0 0755`
  di `customize.sh`.

<!-- /warning -->

#### Ruang di /metadata

`/metadata` berukuran kecil (sering kali sekitar 10 MB) dan juga menyimpan kunci
enkripsi serta status OTA. Karena itu ksud menyisakan setidaknya 8 MB ruang
kosong dan menggunakan paling banyak 4 MB untuk preinit. Modul disalin dalam
urutan alfabetis berdasarkan ID modul; modul yang tidak muat akan dilewati
sepenuhnya, dan pemasang mencetak peringatan. Periksa hasilnya dengan:

```sh
ksud module preinit status
```

#### Perlindungan bootloop

Sebelum menjalankan aksi apa pun, runner menaikkan penghitung boot, yang dihapus
oleh ksud saat boot selesai. Setelah 3 kali boot berturut-turut yang tidak
selesai, preinit dilewati dan tetap dinonaktifkan hingga konten preinit suatu
modul berubah atau Anda menjalankan:

```sh
ksud module preinit reset
```

preinit juga tidak dijalankan dalam mode charger, dan mode aman menonaktifkan
semua modul, yang menghapus konten preinit mereka untuk boot berikutnya. Untuk
keluar dari bootloop secara manual, hapus `/metadata/vold/ksu/preinit` (atau
`/metadata/watchdog/ksu/preinit`, `/metadata/ksu/preinit`, mana pun yang ada)
dari recovery, atau jalankan `fastboot boot` dengan image stok lalu hapus di
sana.

<!-- tip -->

- preinit **tidak tersedia** dalam **mode late-load** dan pada perangkat yang
  tidak menggunakan init dua tahap (perangkat yang diluncurkan dengan
  system-as-root sebelum Android 10).
- Jika kernel yang berjalan tidak menjalankan preinit (mode late-load,
  `preinit=0`, atau kernel yang dibangun tanpanya), ksud tidak menyalin apa pun
  ke `/metadata` dan `ksud module preinit status` melaporkan modul sebagai
  `unsupported`.
- preinit dapat dinonaktifkan sepenuhnya dengan parameter `preinit=0` pada modul
  kernel KernelSU, yang ditetapkan oleh `ksud boot-patch` / `boot-patch-v2`
  dengan `--no-preinit`.
- Siapa pun yang dapat menulis ke `/metadata` dapat menjalankan kode sedini ini.
  Pasang hanya modul yang Anda percayai.

<!-- /tip -->

## Pemasangan module

Penginstal modul KernelSU adalah modul KernelSU yang dikemas dalam file zip yang
dapat di-flash di aplikasi pengelola KernelSU. Pemasang modul KernelSU yang
paling sederhana hanyalah modul KernelSU yang dikemas sebagai file zip.

```txt
module.zip
│
├── customize.sh                       &lt;--- (Optional, more details later)
│                                           This script will be sourced by update-binary
├── ...
├── ...  /* The rest of module's files */
│
```

<!-- warning -->

Modul KernelSU TIDAK didukung untuk diinstal dalam pemulihan kustom!!

<!-- /warning -->

### Kostumisasi

Jika Anda perlu menyesuaikan proses penginstalan modul, secara opsional Anda
dapat membuat skrip di penginstal bernama `customize.sh`. Skrip ini akan
_sourced_ (tidak dijalankan!) oleh skrip penginstal modul setelah semua file
diekstrak dan izin default serta konteks sekon diterapkan. Ini sangat berguna
jika modul Anda memerlukan penyiapan tambahan berdasarkan ABI perangkat, atau
Anda perlu menyetel izin khusus/konteks kedua untuk beberapa file modul Anda.

Jika Anda ingin sepenuhnya mengontrol dan menyesuaikan proses penginstalan,
nyatakan `SKIPUNZIP=1` di `customize.sh` untuk melewati semua langkah
penginstalan default. Dengan melakukannya, `customize.sh` Anda akan bertanggung
jawab untuk menginstal semuanya dengan sendirinya.

Skrip `customize.sh` berjalan di shell BusyBox `ash` KernelSU dengan "Mode
Mandiri" diaktifkan. Variabel dan fungsi berikut tersedia:

#### Variable

- `KSU` (bool): variabel untuk menandai bahwa skrip berjalan di lingkungan
  KernelSU, dan nilai variabel ini akan selalu benar. Anda dapat menggunakannya
  untuk membedakan antara KernelSU dan Magisk.
- `BAKASU` (bool): variabel untuk menandai bahwa skrip berjalan di lingkungan
  BakaSU, dan nilai variabel ini akan selalu true.
- `KSU_VER` (string): string versi dari KernelSU yang diinstal saat ini (mis.
  `v0.4.0`)
- `KSU_VER_CODE` (int): kode versi KernelSU yang terpasang saat ini di ruang
  pengguna (mis. `10672`)
- `KSU_KERNEL_VER_CODE` (int): kode versi KernelSU yang terpasang saat ini di
  ruang kernel (mis. `10672`)
- `BOOTMODE` (bool): selalu `true` di KernelSU
- `MODPATH` (jalur): jalur tempat file modul Anda harus diinstal
- `TMPDIR` (jalur): tempat di mana Anda dapat menyimpan file untuk sementara
- `ZIPFILE` (jalur): zip instalasi modul Anda
- `ARCH` (string): arsitektur CPU perangkat. Nilainya adalah `arm`, `arm64`,
  `x86`, `x64`, atau `riscv64`
- `IS64BIT` (bool): `true` jika `$ARCH` adalah `arm64`, `x64`, atau `riscv64`
- `API` (int): level API (versi Android) perangkat (mis. `23` untuk Android 6.0)
- `KSU_UAPI_VER` (int): versi UAPI ruang pengguna KernelSU (ksud) (mis. `2`).
  Versi ini bertambah ketika ada perubahan yang merusak kompatibilitas pada
  driver kernel, dan dapat digunakan oleh modul untuk memeriksa kompatibilitas.
- `KSU_RUNTIME_MODE` (string): mode runtime KernelSU saat ini. Nilai yang
  mungkin adalah `built-in` (mode GKI, dikompilasi ke dalam kernel), `lkm`
  (dimuat sebagai modul kernel saat boot), atau `late-load` (dimuat sebagai
  modul kernel setelah boot).
- `KSU_LATE_LOAD` (int?): jika KernelSU dimuat secara terlambat setelah boot,
  variabel ini diatur ke `1`; jika tidak, variabel ini tidak diatur.
- `KSU_HAS_HOT_INSTALL` (bool): `true` jika pemasang mendukung [hot
  install](#hot-install).

<!-- warning -->

Di KernelSU, MAGISK_VER_CODE selalu 25200 dan MAGISK_VER selalu v25.2. Tolong
jangan gunakan kedua variabel ini untuk menentukan apakah itu berjalan di
KernelSU atau tidak.

<!-- /warning -->

#### Fungsi

```txt
ui_print <msg>
    print <msg> to console
    Avoid using 'echo' as it will not display in custom recovery's console

abort <msg>
    print error message <msg> to console and terminate the installation
    Avoid using 'exit' as it will skip the termination cleanup steps

set_perm <target> <owner> <group> <permission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    this function is a shorthand for the following commands:
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    if [context] is not set, the default is "u:object_r:system_file:s0"
    for all files in <directory>, it will call:
       set_perm file owner group filepermission context
    for all directories in <directory> (including itself), it will call:
       set_perm dir owner group dirpermission context
```

### Instalasi hot {#hot-install}

Secara default, modul yang baru dipasang atau diperbarui ditempatkan di
`/data/adb/modules_update` dan hanya berlaku setelah reboot. Jika modul Anda
tidak bergantung pada apa pun yang hanya terjadi saat boot, `customize.sh` dapat
meminta KernelSU untuk menerapkannya segera:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

Permintaan dievaluasi pada waktu pemasangan, sehingga modul yang memutuskan
apakah reboot diperlukan, misalnya dengan hanya meminta hot install ketika versi
baru tidak mengubah file `system`-nya.

Setelah pemasang (termasuk `customize.sh` dan `metainstall.sh` milik metamodul)
selesai dengan sukses, KernelSU:

1. Mengganti `/data/adb/modules/<id>` dengan versi baru. Direktori lama
   dipindahkan ke samping dan hanya dihapus pada boot berikutnya, sehingga
   proses dan mount yang masih menggunakan versi lama tetap berfungsi hingga
   saat itu.
2. Memuat `sepolicy.rule` milik modul. Aturan hanya pernah ditambahkan, sehingga
   aturan yang dihapus oleh versi baru tetap aktif hingga reboot berikutnya.
3. Menjalankan `MODULE_HOT_RUN_SCRIPT`, yaitu jalur relatif terhadap direktori
   modul, dengan cara yang sama seperti skrip boot: di namespace mount global,
   dengan direktori skrip sebagai direktori kerja. Keluarannya ditampilkan di
   pemasang, stdin-nya `/dev/null`, dan `SIGPIPE` diabaikan, sehingga proses
   latar belakang tidak dihentikan saat pemasang berakhir. Pemasang menunggunya
   hingga 30 detik; jalankan layanan yang berjalan lama di latar belakang. Jika
   skrip tidak ada, skrip dilewati.
4. Tidak meninggalkan flag `update`, sehingga manajer tidak meminta reboot.

Modul tetap terpasang secara hot meskipun pemuatan `sepolicy.rule` gagal atau
skrip gagal atau kehabisan waktu; periksa keluaran pemasang.

Seperti instalasi lainnya, ini mengaktifkan modul meskipun versi sebelumnya
dinonaktifkan.

Berlaku segera: file modul itu sendiri, WebUI, `action.sh`, dan informasi di
`module.prop`.

Hanya diterapkan pada boot berikutnya: file di bawah `system` dan direktori
partisi lainnya (yang di-mount oleh metamodul), `system.prop`, `initrc`,
`preinit`, serta tahap `post-fs-data.sh`, `post-mount.sh`, `service.sh`, dan
`boot-completed.sh`. Tahap-tahap itu **tidak** dijalankan selama hot install,
tetapi tetap berjalan pada setiap boot seperti biasa. Jika Anda memerlukan
efeknya sekarang, lakukan di `MODULE_HOT_RUN_SCRIPT`, misalnya dengan memulai
layanan Anda atau memanggil `resetprop`.

Versi lama tidak dihentikan untuk Anda, dan `uninstall.sh` tidak dijalankan pada
pembaruan. Jika modul Anda menjalankan daemon, `MODULE_HOT_RUN_SCRIPT` sebaiknya
menghentikan instans lama sebelum memulai yang baru.

KernelSU beralih untuk menerapkan modul pada reboot berikutnya, dan mencetak
alasannya, ketika:

- Modul yang sedang dipasang adalah metamodul.
- Perangkat berada dalam mode aman.
- `MODULE_HOT_RUN_SCRIPT` bukan jalur relatif ke file di dalam modul (symlink
  yang mengarah ke luar modul ditolak).
- Direktori modul tidak dapat diganti.

## Skrip boot

Di KernelSU, skrip dibagi menjadi dua jenis berdasarkan mode operasinya: mode
post-fs-data dan mode layanan late_start:

- mode pasca-fs-data
  - Tahap ini adalah BLOKIR. Proses boot dijeda sebelum eksekusi selesai, atau
    10 detik telah berlalu.
  - Skrip dijalankan sebelum modul apa pun dipasang. Ini memungkinkan pengembang
    modul untuk menyesuaikan modul mereka secara dinamis sebelum dipasang.
  - Tahap ini terjadi sebelum Zygote dimulai, yang berarti segalanya di Android
  - **PERINGATAN:** menggunakan `setprop` akan menghentikan proses booting!
    Silakan gunakan `resetprop -n <prop_name> <prop_value>` sebagai gantinya.
  - **Hanya jalankan skrip dalam mode ini jika perlu.**
- mode layanan late_start
  - Tahap ini NON-BLOCKING. Skrip Anda berjalan paralel dengan proses booting
    lainnya.
  - **Ini adalah tahap yang disarankan untuk menjalankan sebagian besar skrip.**

Di KernelSU, skrip startup dibagi menjadi dua jenis berdasarkan lokasi
penyimpanannya: skrip umum dan skrip modul:

- Skrip Umum
  - Ditempatkan di `/data/adb/post-fs-data.d` atau `/data/adb/service.d`
  - Hanya dieksekusi jika skrip disetel sebagai dapat dieksekusi
    (`chmod +x script.sh`)
  - Skrip di `post-fs-data.d` berjalan dalam mode post-fs-data, dan skrip di
    `service.d` berjalan di mode layanan late_start.
  - Modul seharusnya **TIDAK** menambahkan skrip umum selama instalasi
- Skrip Modul
  - Ditempatkan di folder modul itu sendiri
  - Hanya dijalankan jika modul diaktifkan
  - `post-fs-data.sh` berjalan dalam mode post-fs-data, dan `service.sh`
    berjalan dalam mode layanan late_start.

Semua skrip boot akan berjalan di shell BusyBox `ash` KernelSU dengan "Mode
Mandiri" diaktifkan.

### Penjelasan proses skrip boot

Berikut adalah proses boot Android yang relevan (sebagian bagian dihilangkan),
yang mencakup cara kerja KernelSU (ditandai dengan tanda bintang di awal), dan
dapat membantu Anda lebih memahami tujuan skrip-skrip modul ini:

```txt
0. Bootloader (nothing on screen)
load patched boot.img
load kernel:
    - GKI mode: GKI kernel with KernelSU integrated
    - LKM mode: stock kernel
...

1. kernel exec init (OEM logo on screen):
    - GKI mode: stock init
    - LKM mode: exec ksuinit, insmod kernelsu.ko, exec stock init
mount /dev, /dev/pts, /proc, /sys, etc.
  *preinit: before loading SELinux policy, the kernel runs modules' preinit.conf
property-init -&gt; read default props
read init.rc
  *initrc injection: Kernel hook appends KernelSU core RC and module modules.rc to init.rc
...
early-init -&gt; init -&gt; late_init
early-fs
   start vold
fs
  mount /vendor, /system, /persist, etc.
post-fs-data
  *safe mode check
  *execute general scripts in post-fs-data.d/
  *load sepolicy.rule
  *execute metamodule's post-fs-data.sh (if exists)
  *execute module scripts post-fs-data.sh
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pre)load system.prop (same as resetprop -n)
  *execute metamodule's metamount.sh (mounts all modules)
  *execute general scripts in post-mount.d/
  *execute metamodule's post-mount.sh (if exists)
  *execute module scripts post-mount.sh
zygote-start
load_all_props_action
  *execute resetprop (actual set props for resetprop with -n option)
... -&gt; boot
  class_start core
    start-service logd, console, vold, etc.
  class_start main
    start-service adb, netd (iptables), zygote, etc.

2. kernel2user init (ROM animation on screen, start by service bootanim)
*execute general scripts in service.d/
*execute metamodule's service.sh (if exists)
*execute module scripts service.sh
*set props for resetprop without -p option
  **(Zygisk) hook zygote (start zygiskd)
  **(Zygisk) mount zygisksu/module.prop
start system apps (autostart)
...
boot complete (broadcast ACTION_BOOT_COMPLETED event)
*execute general scripts in boot-completed.d/
*execute metamodule's boot-completed.sh (if exists)
*execute module scripts boot-completed.sh

3. User operable (lock screen)
input password to decrypt /data/data
*actual set props for resetprop with -p option
start user apps (autostart)
```

Jika Anda tertarik dengan Android Init Language, disarankan untuk membaca
[dokumentasinya](https://android.googlesource.com/platform/system/core/+/master/init/README.md).

## Mode late-load {#soft-reboot}

Selain alur boot standar yang dijelaskan di atas, KernelSU mendukung **mode
late-load** untuk skenario LKM (Loadable Kernel Module). Dalam mode ini, modul
kernel KernelSU dimuat **setelah sistem sepenuhnya boot**, bukan selama proses
init.

```txt
ksud soft-reboot:
  1. Reset sys.boot_completed to 0
  2. Run emulated-soft-reboot stage (blocking, up to 5s)
  3. Stop Android userspace services (stop) and wait for them to exit
  4. Run post-fs-data stage (module updates/removals, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Start Android userspace services (start)
  6. Run service stage (non-blocking)
  7. Wait for sys.boot_completed and run boot-completed stage (non-blocking)
```

Karena init tidak dimulai ulang, `preinit` dan injeksi `initrc` tidak dijalankan
ulang selama soft reboot (perubahannya baru berlaku pada reboot penuh
berikutnya), dan pernyataan `sepolicy.rule` yang sebelumnya dimuat tetap aktif
di kernel sementara aturan baru ditambahkan.

### Kapan late-load terjadi?

Late-load dipicu dengan menjalankan perintah `ksud late-load`. Perintah ini:

Karena sistem sudah sepenuhnya berjalan, mekanisme tertentu saat boot tidak
tersedia atau tidak diperlukan.

## Mode late-load {#late-load-mode}

Selain alur boot standar yang dijelaskan di atas, KernelSU mendukung **mode
late-load** untuk skenario LKM (Loadable Kernel Module). Dalam mode ini, modul
kernel KernelSU dimuat **setelah sistem selesai melakukan boot**, bukan selama
proses init.

### Kapan late-load terjadi?

Late-load dipicu dengan menjalankan perintah `ksud late-load`. Perintah ini:

1. Mendeteksi versi KMI saat ini dan memuat `kernelsu.ko` yang sesuai dari aset
   yang tertanam.
2. Melakukan inisialisasi modul (aturan SELinux, daftar izin, fitur, dll.) yang
   biasanya terjadi selama boot.

Karena sistem sudah berjalan sepenuhnya, mekanisme waktu boot tertentu tidak
tersedia atau tidak diperlukan.

### Perbedaan dengan boot standar

| Perilaku                                         | Boot standar |          Mode late-load           |
| ------------------------------------------------ | :----------: | :-------------------------------: |
| Modul kernel dimuat oleh init (PID 1)            |      Ya      |    Tidak (dimuat setelah boot)    |
| injeksi initrc (file `.rc` modul ke init.rc)     |      Ya      |          Tidak tersedia           |
| preinit (modul `preinit/preinit.conf`)           |      Ya      |          Tidak tersedia           |
| hook kprobe untuk ksud (execve/read/fstat/input) |      Ya      |             Dilewati              |
| Deteksi mode aman (tombol volume)                |      Ya      |       Selalu dinonaktifkan        |
| Pengambilan log boot (logcat/dmesg)              |      Ya      |             Dilewati              |
| Pemeriksaan koeksistensi Magisk                  |      Ya      |             Dilewati              |
| Event `post-fs-data` dilaporkan ke kernel        |      Ya      |             Dilewati              |
| Event `boot-completed` dilaporkan ke kernel      |      Ya      |    Diatur langsung selama init    |
| skrip `post-fs-data.sh` / `post-fs-data.d/`      |      Ya      | Digantikan oleh tahap `late-load` |
| Pemuatan `system.prop`                           |      Ya      |                Ya                 |
| Mount OverlayFS (metamodul)                      |      Ya      |                Ya                 |
| skrip `post-mount.sh` / `post-mount.d/`          |      Ya      |                Ya                 |
| skrip `service.sh` / `service.d/`                |      Ya      |                Ya                 |
| skrip `boot-completed.sh` / `boot-completed.d/`  |      Ya      |                Ya                 |
| Variabel lingkungan `KSU_LATE_LOAD`              | Belum diatur |           Diatur ke `1`           |
| Flag info kernel `0x4`                           | Belum diatur |              Diatur               |

### Urutan eksekusi skrip

Dalam mode late-load, urutan eksekusi skrip adalah:

```txt
ksud late-load:
  1. Load kernelsu.ko (if not already loaded)
  2. Extract binaries, handle module updates, load SELinux rules, init features
  3. Execute late-load.d/ and module late-load scripts (blocking)
  4. Load system.prop (resetprop -n)
  5. Execute metamodule mount script (OverlayFS)
  6. Execute post-mount.d/ and module post-mount.sh (blocking)
  7. Execute service.d/ and module service.sh (non-blocking)
  8. Execute boot-completed.d/ and module boot-completed.sh (non-blocking)
```

### Skrip khusus late-load

Modul dapat menyediakan skrip `late-load.sh` yang berjalan **hanya** dalam mode
late-load, sebagai pengganti `post-fs-data.sh`. Skrip ini berjalan sebelum
mounting OverlayFS, mirip dengan `post-fs-data.sh` pada alur standar.

Selain itu, skrip umum dapat ditempatkan di `/data/adb/late-load.d/` untuk
dijalankan selama tahap ini.

### Mendeteksi mode late-load dalam skrip

Modul dapat mendeteksi mode late-load dengan memeriksa variabel lingkungan
`KSU_LATE_LOAD`:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

Ini memungkinkan modul menyesuaikan perilakunya, misalnya melewati operasi yang
hanya diperlukan selama boot awal.
