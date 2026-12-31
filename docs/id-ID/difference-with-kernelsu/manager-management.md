---
sidebar: { group: "Perbedaan dengan KernelSU", order: 10 }
description: Gunakan BakaSU Manager bersama manajer lain yang kompatibel dan pahami apa yang diubah oleh CONFIG_KSU_MULTI_MANAGER_SUPPORT.
---

# Dukungan multimanajer

Secara default, BakaSU memungkinkan Anda menggunakan **beberapa manajer
sekaligus**.

Misalnya, jika Anda sudah menggunakan KernelSU Manager resmi, Anda dapat
memasang BakaSU Manager di sampingnya tanpa menghapus atau menonaktifkan
aplikasi aslinya.

Semua manajer menggunakan driver kernel BakaSU yang sama. Jika Anda mengubah
izin root suatu aplikasi di satu manajer, perubahan itu berlaku di semua
manajer.

<!-- tip title -->

Cara BakaSU melaporkan manajer yang aktif

Ketika beberapa manajer terpasang, supercall UAPI yang mengidentifikasi manajer
ke ruang pengguna melaporkan **manajer yang terakhir Anda gunakan**. Jika Anda
belum membuka manajer mana pun, ia melaporkan **manajer pertama yang ditemukan
driver selama pemindaian**.

BakaSU tidak memberi tahu ruang pengguna apakah modul kernel yang dapat dimuat
(LKM) tertanam. Ini membantu mencegah manajer pihak ketiga meminta Anda
memperbarui LKM yang tertanam.

<!-- /tip -->

## Diaktifkan {#enabled}

Pertahankan pengaturan default, `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`, jika Anda
ingin menggunakan manajer selain BakaSU Manager.

Driver mengenali sertifikat penandatanganan **BakaSU Manager**, **KernelSU
Manager resmi**, dan **KOWSU Manager** secara default. Driver dapat mengenali
beberapa aplikasi yang cocok sekaligus.

<!-- warning title -->

Persyaratan penandatanganan KernelSU

KernelSU menandatangani APK manajernya dengan kunci RSA 2048-bit dan hanya
menggunakan APK Signature Scheme v2. **Driver mungkin tidak mendukung manajer
yang menggunakan tipe atau panjang kunci berbeda, menghilangkan v2, atau
menggabungkan v2 dengan skema penandatanganan lain.**

<!-- /warning -->

Anda dapat mengonfigurasi satu tanda tangan manajer tepercaya tambahan di BakaSU
Manager. Saat kernel memindai manajer, kernel memeriksa setiap APK terhadap
tanda tangan ini serta tanda tangan bawaan.

<!-- tip title -->

Pemeriksaan nama paket BakaSU

Mengaktifkan dukungan multimanajer akan menonaktifkan pembatasan pada sekumpulan
nama paket manajer yang tetap. Ini dapat meningkatkan risiko keamanan. **Dengan
mengaktifkan fitur ini, Anda mengakui risikonya dan menerima tanggung jawab atas
konsekuensinya.**

<!-- /tip -->

## Dinonaktifkan {#disabled}

Jika Anda memelihara kernel dan ingin membatasi akses manajer hanya ke BakaSU
Manager, nonaktifkan opsi ini.

Dengan `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set`, driver hanya memeriksa
nama paket dan tanda tangan BakaSU Manager.

Manajer pihak ketiga dapat tetap terpasang, tetapi driver tidak lagi
mengenalinya sebagai manajer. Anda juga tidak dapat menambahkan tanda tangan
manajer saat runtime.

## Di mana mengubahnya {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` adalah **opsi waktu build**, bukan tombol di
aplikasi manajer.

Di `menuconfig` kernel, buka **KernelSU → Multi KernelSU manager support**. Anda
juga dapat menetapkan opsi tersebut di `defconfig` kernel Anda.

Menetapkan `CONFIG_KSU_DISABLE_MANAGER=y` **menonaktifkan deteksi APK manajer
sepenuhnya**. Dukungan multimanajer kemudian tidak tersedia.
