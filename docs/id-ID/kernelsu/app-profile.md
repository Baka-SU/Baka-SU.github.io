---
sidebar: { group: KernelSU, order: 5 }
description: App Profile membatasi uid, gid, grup, kapabilitas, dan aturan SELinux aplikasi root, serta mengontrol apakah modul di-unmount untuk aplikasi non-root.
---

# App Profile

App Profile adalah mekanisme yang disediakan oleh KernelSU untuk menyesuaikan
konfigurasi berbagai aplikasi.

Untuk aplikasi yang diberikan izin root (yaitu yang dapat menggunakan `su`), App
Profile juga dapat disebut sebagai Root Profile. Fitur ini memungkinkan
penyesuaian aturan `uid`, `gid`, `groups`, `capabilities`, dan `SELinux` pada
perintah `su`, sehingga membatasi hak istimewa pengguna root. Misalnya, fitur
ini dapat memberikan izin jaringan hanya kepada aplikasi firewall sambil menolak
izin akses file, atau memberikan izin shell alih-alih akses root penuh untuk
aplikasi pembeku (freeze): **membatasi kekuasaan sesuai prinsip hak istimewa
paling sedikit.**

Untuk aplikasi biasa tanpa izin root, App Profile dapat mengontrol perilaku
kernel dan sistem modul terhadap aplikasi tersebut. Misalnya, fitur ini dapat
menentukan apakah modifikasi yang dihasilkan modul harus ditangani. Kernel dan
sistem modul dapat mengambil keputusan berdasarkan konfigurasi ini, seperti
melakukan operasi yang mirip dengan "penyembunyian".

## Root Profile

### UID, GID, dan Grup

Sistem Linux memiliki dua konsep: pengguna dan grup. Setiap pengguna memiliki ID
pengguna (UID), dan seorang pengguna dapat tergabung dalam beberapa grup, yang
masing-masing memiliki ID grup (GID) sendiri. ID ini digunakan untuk
mengidentifikasi pengguna dalam sistem dan menentukan sumber daya sistem mana
yang dapat mereka akses.

Pengguna dengan UID 0 dikenal sebagai pengguna root, dan grup dengan GID 0
dikenal sebagai grup root. Grup pengguna root umumnya memiliki hak istimewa
sistem tertinggi.

Pada sistem Android, setiap aplikasi berfungsi sebagai pengguna terpisah
(kecuali dalam kasus UID bersama) dengan UID unik. Misalnya, `0` mewakili
pengguna root, `1000` mewakili `system`, `2000` mewakili shell ADB, dan UID
dalam rentang `10000` hingga `19999` mewakili aplikasi biasa.

<!-- info -->

Di sini, UID yang dimaksud tidak sama dengan konsep multi-pengguna atau profil
kerja di sistem Android. Profil kerja sebenarnya diimplementasikan dengan
membagi rentang UID. Misalnya, 10000-19999 mewakili pengguna utama, sedangkan
110000-119999 mewakili profil kerja. Setiap aplikasi biasa di dalamnya memiliki
UID uniknya sendiri.

<!-- /info -->

Setiap aplikasi dapat memiliki beberapa grup, dengan GID mewakili grup utama
yang biasanya sama dengan UID. Grup lainnya disebut grup tambahan (supplementary
groups). Izin tertentu dikendalikan melalui grup, seperti izin akses jaringan
atau akses Bluetooth.

Misalnya, jika kita menjalankan perintah `id` di shell ADB, keluarannya mungkin
terlihat seperti ini:

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Di sini, UID-nya adalah `2000`, dan GID (ID grup utama) juga `2000`. Selain itu,
proses ini tergabung dalam beberapa grup tambahan, seperti `inet` (menunjukkan
kemampuan membuat soket `AF_INET` dan `AF_INET6`) dan `sdcard_rw` (menunjukkan
izin baca/tulis untuk kartu SD).

Root Profile milik KernelSU memungkinkan penyesuaian UID, GID, dan grup untuk
proses root setelah menjalankan `su`. Misalnya, Root Profile suatu aplikasi root
dapat menetapkan UID-nya ke `2000`, yang berarti saat menggunakan `su`, izin
sebenarnya aplikasi tersebut berada pada level shell ADB. Selain itu, grup
`inet` dapat dihapus, sehingga perintah `su` tidak dapat mengakses jaringan.

<!-- tip title -->

CATATAN

App Profile hanya mengontrol izin proses root setelah menggunakan `su` dan tidak
mengontrol izin aplikasi itu sendiri. Jika aplikasi telah meminta izin akses
jaringan, aplikasi tersebut tetap dapat mengakses jaringan meski tanpa
menggunakan `su`. Menghapus grup `inet` dari `su` hanya mencegah `su` mengakses
jaringan.

<!-- /tip -->

Root Profile ditegakkan di kernel dan tidak bergantung pada perilaku sukarela
aplikasi root, tidak seperti pergantian pengguna atau grup melalui `su`.
Pemberian izin `su` sepenuhnya dikendalikan oleh pengguna, bukan pengembang.

### Kapabilitas

Kapabilitas adalah mekanisme pemisahan hak istimewa di Linux.

Untuk keperluan pemeriksaan izin, implementasi `UNIX` tradisional membedakan dua
kategori proses: proses istimewa (yang effective user ID-nya `0`, disebut
superuser atau root) dan proses tidak istimewa (yang effective UID-nya bukan
nol). Proses istimewa melewati semua pemeriksaan izin kernel, sedangkan proses
tidak istimewa tunduk pada pemeriksaan izin penuh berdasarkan kredensial proses
(biasanya: effective UID, effective GID, dan daftar grup tambahan).

Mulai Linux 2.2, Linux membagi hak istimewa yang secara tradisional terkait
dengan superuser menjadi unit-unit terpisah, yang dikenal sebagai kapabilitas,
yang dapat diaktifkan dan dinonaktifkan secara independen.

Setiap kapabilitas mewakili satu atau lebih hak istimewa. Misalnya,
`CAP_DAC_READ_SEARCH` mewakili kemampuan untuk melewati pemeriksaan izin
pembacaan file, serta izin membaca dan mengeksekusi direktori. Jika pengguna
dengan effective UID `0` (pengguna root) tidak memiliki kapabilitas
`CAP_DAC_READ_SEARCH` atau yang lebih tinggi, artinya meskipun sebagai root, ia
tidak dapat membaca file dengan bebas.

Root Profile milik KernelSU memungkinkan penyesuaian kapabilitas proses root
setelah menjalankan `su`, sehingga memberikan "hak istimewa root" secara
sebagian. Berbeda dengan UID dan GID yang disebutkan di atas, aplikasi root
tertentu memerlukan UID `0` setelah menggunakan `su`. Dalam kasus seperti itu,
membatasi kapabilitas pengguna root dengan UID `0` ini dapat membatasi operasi
yang diizinkan untuk mereka lakukan.

<!-- tip title -->

REKOMENDASI KUAT

[Dokumentasi resmi](https://man7.org/linux/man-pages/man7/capabilities.7.html)
kapabilitas Linux memberikan penjelasan rinci tentang kemampuan yang diwakili
setiap kapabilitas. Jika Anda berniat menyesuaikan kapabilitas, sangat
disarankan untuk membaca dokumen ini terlebih dahulu.

<!-- /tip -->

### SELinux

SELinux adalah mekanisme Mandatory Access Control (MAC) yang kuat. SELinux
bekerja berdasarkan prinsip **tolak secara default**. Tindakan apa pun yang
tidak diizinkan secara eksplisit akan ditolak.

SELinux dapat berjalan dalam dua mode global:

1. Mode permisif: Peristiwa penolakan dicatat, tetapi tidak ditegakkan.
2. Mode enforcing: Peristiwa penolakan dicatat dan ditegakkan.

<!-- warning -->

Sistem Android modern sangat bergantung pada SELinux untuk memastikan keamanan
sistem secara keseluruhan. Sangat disarankan untuk tidak menggunakan sistem
kustom apa pun yang berjalan dalam "mode Permisif" karena tidak memberikan
keunggulan signifikan dibandingkan sistem yang sepenuhnya terbuka.

<!-- /warning -->

Menjelaskan konsep SELinux secara lengkap itu rumit dan di luar cakupan dokumen
ini. Disarankan untuk terlebih dahulu memahami cara kerjanya melalui sumber daya
berikut:

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

Root Profile milik KernelSU memungkinkan penyesuaian konteks SELinux proses root
setelah menjalankan `su`. Aturan kontrol akses tertentu dapat ditetapkan untuk
konteks ini, memungkinkan kontrol yang terperinci atas izin root.

Dalam skenario umum, saat aplikasi menjalankan `su`, aplikasi tersebut
mengalihkan proses ke domain SELinux dengan **akses tanpa batas**, seperti
`u:r:ksu:s0`. Melalui Root Profile, domain ini dapat dialihkan ke domain kustom,
seperti `u:r:app1:s0`, dan serangkaian aturan dapat ditentukan untuk domain ini:

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Perhatikan bahwa aturan `allow app1 * * *` hanya digunakan untuk tujuan
demonstrasi. Dalam praktiknya, aturan ini tidak boleh digunakan secara luas,
karena tidak jauh berbeda dengan mode Permisif.

### Eskalasi

Jika konfigurasi Root Profile tidak ditetapkan dengan benar, skenario eskalasi
dapat terjadi. Pembatasan yang diterapkan oleh Root Profile dapat gagal tanpa
disengaja.

Misalnya, jika Anda memberikan izin root kepada pengguna shell ADB (yang
merupakan kasus umum) lalu memberikan izin root kepada aplikasi biasa, tetapi
mengonfigurasi Root Profile-nya dengan UID 2000 (yaitu UID pengguna shell ADB),
aplikasi tersebut dapat memperoleh akses root penuh dengan menjalankan perintah
`su` dua kali:

1. Eksekusi `su` pertama akan tunduk pada App Profile dan akan beralih ke UID
   `2000` (shell ADB) alih-alih `0` (root).
2. Pada eksekusi `su` kedua, karena UID-nya adalah `2000` dan akses root telah
   diberikan kepada UID `2000` (shell ADB) dalam konfigurasi, aplikasi akan
   memperoleh hak istimewa root penuh.

<!-- tip title -->

tips

Anda dapat mengaktifkan flag `NO_NEW_PRIVS` di `App Profile` kustom Anda. Ini
mencegah proses keluar dan melakukan eskalasi hak istimewa lagi melalui perintah
`su`.

Namun, flag ini **hanya** mencegah KernelSU melakukan eskalasi hak istimewa
untuk proses tersebut; proses itu masih dapat keluar menggunakan mekanisme Linux
lainnya.

Oleh karena itu, berhati-hatilah dengan pengaturan izin Anda.

<!-- /tip -->

## Non-root profile

### Unmount modul

MetaModule pun menyediakan mekanisme systemless untuk memodifikasi partisi
sistem. Namun, beberapa aplikasi mungkin sensitif terhadap perilaku ini. Dalam
kasus ini, kita dapat membongkar modul yang di-mount di aplikasi tersebut dengan
mengatur opsi "Unmount modul".

Selain itu, antarmuka pengaturan manajer KernelSU menyediakan opsi "Unmount
modul secara default". Secara default, opsi ini **diaktifkan**, yang berarti
KernelSU atau beberapa modul akan membongkar (unload) modul untuk aplikasi ini
kecuali pengaturan tambahan diterapkan. Jika Anda tidak menginginkan pengaturan
ini atau jika hal ini memengaruhi aplikasi tertentu, Anda memiliki opsi berikut:

1. Biarkan opsi "Unmount modul secara default" tetap diaktifkan dan nonaktifkan
   opsi "Unmount modul" secara individual di App Profile untuk aplikasi yang
   memerlukan pemuatan modul (berfungsi sebagai "daftar putih").
2. Nonaktifkan opsi "Unmount modul secara default" dan aktifkan opsi "Unmount
   modul" secara individual di App Profile untuk aplikasi yang memerlukan
   pemuatan modul (berfungsi sebagai "daftar hitam").
