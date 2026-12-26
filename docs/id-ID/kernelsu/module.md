---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Guide to developing KernelSU modules, including module layout, module.prop, the customize.sh installer, boot scripts, soft reboot, and late-load mode.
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

DIFFERENCE WITH KERNELSU

You can use the environment variable `BAKASU` to determine if a script is
running in BakaSU. If running in BakaSU, this value will be set to `true`.

<!-- /tip -->

### `system` directory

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

A module can run a few actions **before the SELinux policy is loaded and before
init.rc is parsed**, for example to load a kernel module, run a static program
or write procfs/sysfs. Put them in a `preinit/` directory described by
`preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud copies the whole `preinit/` directory of every enabled module to the
`/metadata` partition. On the next boot a runner embedded in the KernelSU kernel
module executes the actions when first stage init hands over to
`/system/bin/init selinux_setup`. At this point `/metadata`, `/system` and
`/vendor` are mounted and `/proc`, `/sys` and `/dev` are available, but there is
no policy, no property service and no ueventd yet. Modules are processed in
alphabetical order of module ID.

#### preinit.conf

One action per line. Lines starting with `#` and empty lines are ignored.
Arguments are separated by blanks; use double quotes to keep blanks in an
argument and `\"` / `\\` for a literal quote or backslash. Variables are **not**
expanded. Relative paths are relative to the module's preinit directory. Lines
are at most 4 KB and the file at most 64 KB.

| Action   | Syntax                            | Meaning                                                                                                                                                                                                                                                         |
| -------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | Load a kernel module. Undefined symbols are looked up in the kernel's kallsyms and bound before `init_module`, so the module may use non-exported symbols; a module that needs no such binding is loaded with `finit_module`. Parameters are joined with spaces |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Run a program and wait for it. A non-zero exit status is a failure. It is killed after 5000 ms by default                                                                                                                                                       |
| `write`  | `write <path> <content>`          | Write `content` to an existing file, without a trailing newline. Meant for procfs/sysfs                                                                                                                                                                         |

Append `?` to an action to ignore its failure. Any other failing action stops
the rest of **this** module; the next module still runs.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Programs started by `exec` run as root with full capabilities and no SELinux
restriction. Their working directory is the module's preinit directory, stdin is
`/dev/null` and stdout/stderr are forwarded to the kernel log line by line with
a `ksu_preinit[<MODID>]:` prefix. The environment contains only `KSU=true`,
`KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` and `PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

LIMITATIONS

- There is no shell: only **statically linked** programs work, `/apex` is not
  mounted yet.
- `/dev` only contains the nodes created by first stage init; ueventd is not
  running.
- The firmware loader has no userspace fallback, firmware must be loadable
  directly from `/vendor/firmware` and similar paths.
- Properties can neither be read nor set.
- Only the vendor modules of first stage are loaded. A `.ko` that depends on
  symbols from vendor_dlkm (loaded in second stage) fails to load.
- Nothing may keep running: all processes left over when preinit ends are
  killed. The whole preinit stage is limited to 30 seconds.
- Changes take effect on the **next boot**; a hot install does not run preinit.
- The directory and `preinit.conf` (and the `.ko` / program files used) must be
  owned by root and not writable by group or others. ksud takes care of this
  when copying.
- ksud keeps the permission bits of each file (minus group/other write). The
  installer sets module files to `0644`, so programs run by `exec` need
  `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` in `customize.sh`.

<!-- /warning -->

#### Space on /metadata

`/metadata` is small (often around 10 MB) and also holds encryption keys and OTA
state. ksud therefore keeps at least 8 MB free and uses at most 4 MB for
preinit. Modules are copied in alphabetical order of module ID; a module that
does not fit is skipped entirely, and the installer prints a warning. Check the
result with:

```sh
ksud module preinit status
```

#### Bootloop protection

Before running any action the runner increments a boot counter, which ksud
clears when boot completes. After 3 boots in a row that did not complete,
preinit is skipped and stays disabled until the preinit content of a module
changes or you run:

```sh
ksud module preinit reset
```

preinit is also not run in charger mode, and safe mode disables all modules,
which removes their preinit content for the next boot. To get out of a bootloop
by hand, delete `/metadata/vold/ksu/preinit` (or
`/metadata/watchdog/ksu/preinit`, `/metadata/ksu/preinit`, whichever exists)
from recovery, or `fastboot boot` the stock image and delete it there.

<!-- tip -->

- preinit is **not available** in **late-load mode** and on devices that do not
  use a two stage init (devices launched with system-as-root before Android 10).
- When the running kernel does not run preinit (late-load mode, `preinit=0`, or
  a kernel built without it), ksud copies nothing to `/metadata` and
  `ksud module preinit status` reports the modules as `unsupported`.
- preinit can be disabled entirely with the `preinit=0` parameter of the
  KernelSU kernel module, which `ksud boot-patch` / `boot-patch-v2` set with
  `--no-preinit`.
- Anyone who can write to `/metadata` can run code this early. Only install
  modules you trust.

<!-- /tip -->

## Pemasangan module

Penginstal modul KernelSU adalah modul KernelSU yang dikemas dalam file zip yang
dapat di-flash di aplikasi pengelola KernelSU. Pemasang modul KernelSU yang
paling sederhana hanyalah modul KernelSU yang dikemas sebagai file zip.

```txt
module.zip
│
├── customize.sh                       <--- (Optional, more details later)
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
- `BAKASU` (bool): a variable to mark that the script is running in the BakaSU
  environment, and the value of this variable will always be true.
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
- `KSU_HAS_HOT_INSTALL` (bool): `true` if the installer supports [hot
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

### Hot install {#hot-install}

By default, a newly installed or updated module is staged in
`/data/adb/modules_update` and only takes effect after a reboot. If your module
does not depend on anything that only happens at boot, `customize.sh` can ask
KernelSU to apply it right away:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

The request is evaluated at install time, so the module decides whether a reboot
is needed, for example by only requesting a hot install when the new version
does not change its `system` files.

Once the installer (including `customize.sh` and a metamodule's
`metainstall.sh`) finishes successfully, KernelSU:

1. Replaces `/data/adb/modules/<id>` with the new version. The old directory is
   moved aside and only deleted on the next boot, so processes and mounts still
   using the old version keep working until then.
2. Loads the module's `sepolicy.rule`. Rules are only ever added, so rules
   dropped by the new version stay active until the next reboot.
3. Runs `MODULE_HOT_RUN_SCRIPT`, a path relative to the module directory, the
   same way as boot scripts: in the global mount namespace, with the script's
   directory as the working directory. Its output is shown in the installer,
   stdin is `/dev/null` and `SIGPIPE` is ignored, so background processes are
   not killed when the installer goes away. The installer waits up to 30 seconds
   for it; start long-running services in the background. If the script does not
   exist it is skipped.
4. Leaves no `update` flag behind, so the manager does not ask for a reboot.

The module stays hot installed even if loading `sepolicy.rule` fails or the
script fails or times out; check the installer output.

Like any install, this enables the module even if the previous version was
disabled.

Effective immediately: the module files themselves, WebUI, `action.sh` and the
information in `module.prop`.

Only applied on the next boot: files under `system` and the other partition
directories (mounted by the metamodule), `system.prop`, `initrc`, `preinit`, and
the `post-fs-data.sh`, `post-mount.sh`, `service.sh` and `boot-completed.sh`
stages. They are **not** run during a hot install, but keep running on every
boot as usual. If you need their effect now, do it in `MODULE_HOT_RUN_SCRIPT`,
e.g. by starting your service or calling `resetprop`.

The old version is not stopped for you, and `uninstall.sh` is not run on
updates. If your module runs a daemon, `MODULE_HOT_RUN_SCRIPT` should stop the
old instance before starting the new one.

KernelSU falls back to applying the module on the next reboot, and prints the
reason, when:

- The module being installed is a metamodule.
- The device is in safe mode.
- `MODULE_HOT_RUN_SCRIPT` is not a relative path to a file inside the module
  (symlinks pointing outside the module are rejected).
- The module directory cannot be replaced.

## Boot scripts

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

### Boot scripts process explanation

The following is the relevant boot process for Android (some parts are omitted),
which includes the operation of KernelSU (with leading asterisks), and can help
you better understand the purpose of these module scripts:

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
property-init -> read default props
read init.rc
  *initrc injection: Kernel hook appends KernelSU core RC and module modules.rc to init.rc
...
early-init -> init -> late_init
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
... -> boot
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

If you're interested in Android Init Language, it's recommended to read its
[documentation](https://android.googlesource.com/platform/system/core/+/master/init/README.md).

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

Because init is not restarted, `preinit` and `initrc` injection do not re-run
during a soft reboot (changes to them take effect on the next full reboot), and
previously loaded `sepolicy.rule` statements remain active in the kernel while
new rules are added.

### Kapan late-load terjadi?

Late-load dipicu dengan menjalankan perintah `ksud late-load`. Perintah ini:

Karena sistem sudah sepenuhnya berjalan, mekanisme tertentu saat boot tidak
tersedia atau tidak diperlukan.

## Late-load mode {#late-load-mode}

In addition to the standard boot flow described above, KernelSU supports a
**late-load mode** for LKM (Loadable Kernel Module) scenarios. In this mode, the
KernelSU kernel module is loaded **after the system has fully booted**, rather
than during the init process.

### When does late-load happen?

Late-load is triggered by running the `ksud late-load` command. This command:

1. Detects the current KMI version and loads the corresponding `kernelsu.ko`
   from embedded assets.
2. Performs module initialization (SELinux rules, allowlist, features, etc.)
   that would normally happen during boot.

Since the system is already fully running, certain boot-time mechanisms are
unavailable or unnecessary.

### Differences from standard boot

| Behavior                                          | Standard boot |        Late-load mode         |
| ------------------------------------------------- | :-----------: | :---------------------------: |
| Kernel module loaded by init (PID 1)              |      Yes      |    No (loaded after boot)     |
| initrc injection (module `.rc` files to init.rc)  |      Yes      |          Unavailable          |
| preinit (module `preinit/preinit.conf`)           |      Yes      |          Unavailable          |
| kprobe hooks for ksud (execve/read/fstat/input)   |      Yes      |            Skipped            |
| Safe mode detection (volume key)                  |      Yes      |        Always disabled        |
| Boot log capture (logcat/dmesg)                   |      Yes      |            Skipped            |
| Magisk coexistence check                          |      Yes      |            Skipped            |
| `post-fs-data` event reported to kernel           |      Yes      |            Skipped            |
| `boot-completed` event reported to kernel         |      Yes      |   Set directly during init    |
| `post-fs-data.sh` / `post-fs-data.d/` scripts     |      Yes      | Replaced by `late-load` stage |
| `system.prop` loading                             |      Yes      |              Yes              |
| OverlayFS mount (metamodule)                      |      Yes      |              Yes              |
| `post-mount.sh` / `post-mount.d/` scripts         |      Yes      |              Yes              |
| `service.sh` / `service.d/` scripts               |      Yes      |              Yes              |
| `boot-completed.sh` / `boot-completed.d/` scripts |      Yes      |              Yes              |
| `KSU_LATE_LOAD` environment variable              |    Not set    |          Set to `1`           |
| Kernel info flag `0x4`                            |    Not set    |              Set              |

### Script execution order

In late-load mode, the script execution order is:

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

### Late-load specific scripts

Modules can provide a `late-load.sh` script that runs **only** in late-load
mode, as a replacement for `post-fs-data.sh`. This script runs before OverlayFS
mounting, similar to `post-fs-data.sh` in the standard flow.

Additionally, general scripts can be placed in `/data/adb/late-load.d/` to run
during this stage.

### Detecting late-load mode in scripts

Modules can detect late-load mode by checking the `KSU_LATE_LOAD` environment
variable:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

This allows modules to adjust their behavior accordingly, for example skipping
operations that are only needed during early boot.
