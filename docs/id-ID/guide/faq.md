---
description: "Pecahkan masalah kesalahan build MODULE_DEVICE_TABLE dan modul BakaSU yang berhenti berfungsi karena versi kernel dan manajer yang tidak kompatibel."
sidebar: { "label": "FAQ", "order": 30, "group": "Memulai" }
---

# FAQ

## Kesalahan kompilasi saat memanggil makro `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

Kesalahan terjadi karena `input handler` **di kode sumber kernel** rusak,
sehingga verifikasi tipe parameter dan penguraian sintaks tidak dapat berjalan
normal saat makro dipanggil.

Harap tambahkan panggilan yang sesuai ke kode sumber kernel sesuai
[dokumen](manual-integrate.md#input-hooks)

## Modul tidak berfungsi {#MODULE-NOT-WORKING}

<!-- info title -->

Catatan

Bagian ini hanya dijawab untuk modul yang memerlukan perubahan sepolicy. Modul
seperti LSPosed/ZygiskNext akan mengalami masalah ini.

<!-- /info -->

Sejak commit BakaSU [`436d333`](https://github.com/BakaSU/BakaSU/commit/436d333)
dan seterusnya, karena refaktorisasi bagian sepolicy yang mengikuti KernelSU
upstream, modul mungkin tidak berfungsi **jika kernel atau manajer berada di
bawah versi 34634 atau berasal dari versi sebelum commit ini**.

Harap <mark>perbarui **baik** kernel maupun manajer ke versi 34634 atau lebih
baru</mark> untuk mengatasi masalah ini.
