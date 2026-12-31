---
sidebar: { parent: /kernelsu/module }
description: Bangun antarmuka web untuk modul KernelSU dengan HTML, CSS, dan JavaScript, menggunakan direktori webroot dan API JavaScript yang disediakan manajer.
---

# WebUI Modul

Selain menjalankan skrip boot dan memodifikasi file sistem, modul KernelSU dapat
menampilkan antarmuka pengguna dan berinteraksi langsung dengan pengguna.

Modul dapat mendefinisikan halaman HTML + CSS + JavaScript dengan teknologi web
apa pun. Manajer KernelSU menampilkan halaman tersebut melalui WebView dan
menyediakan API untuk berinteraksi dengan sistem, seperti menjalankan perintah
shell.

## Direktori `webroot`

File sumber daya web harus ditempatkan di subdirektori `webroot` dari direktori
root modul, dan **WAJIB** ada file bernama `index.html`, yang merupakan entri
halaman modul. Struktur modul paling sederhana yang berisi antarmuka web adalah
sebagai berikut:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Saat memasang modul, KernelSU akan otomatis menetapkan izin dan konteks SELinux
untuk direktori ini. Jika Anda tidak tahu apa yang Anda lakukan, jangan
menetapkan izin untuk direktori ini sendiri!

<!-- /warning -->

Jika halaman Anda berisi CSS dan JavaScript, Anda juga perlu menempatkannya di
direktori ini.

## API JavaScript

Jika hanya berupa halaman tampilan, halaman tersebut akan berfungsi seperti
halaman web biasa. Namun, yang terpenting adalah KernelSU menyediakan
serangkaian API sistem, yang memungkinkan implementasi fungsi khusus modul.

KernelSU menyediakan pustaka JavaScript, yang diterbitkan di
[npm](https://www.npmjs.com/package/kernelsu) dan dapat digunakan dalam kode
JavaScript halaman web Anda.

Misalnya, Anda dapat menjalankan perintah shell untuk mendapatkan konfigurasi
tertentu atau memodifikasi properti:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

Anda juga dapat membuat halaman menjadi layar penuh atau menampilkan toast.

[Dokumentasi API](https://www.npmjs.com/package/kernelsu)

Jika Anda merasa API yang ada tidak memenuhi kebutuhan Anda atau tidak nyaman
digunakan, Anda dipersilakan memberikan saran kepada kami [di
sini](https://github.com/tiann/KernelSU/issues)!

## Beberapa tips

1. Anda dapat menggunakan `localStorage` seperti biasa untuk menyimpan sebagian
   data, tetapi ingatlah bahwa data tersebut akan hilang jika aplikasi manajer
   di-uninstall. Jika Anda memerlukan penyimpanan persisten, Anda perlu
   menyimpan data secara manual di direktori tertentu.
2. Untuk halaman sederhana, kami merekomendasikan penggunaan
   [parceljs](https://parceljs.org/) untuk pengemasan. Alat ini tidak memerlukan
   konfigurasi awal dan sangat mudah digunakan. Namun, jika Anda ahli front-end
   atau memiliki preferensi sendiri, silakan gunakan alat pilihan Anda!
