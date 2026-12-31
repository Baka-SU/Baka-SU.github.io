---
sidebar: { parent: /kernelsu/module }
description: Konfigurasi key-value bawaan untuk modul KernelSU, dengan nilai persisten dan sementara yang dikelola melalui perintah ksud module config.
---

# Konfigurasi Modul

KernelSU menyediakan sistem konfigurasi bawaan yang memungkinkan modul menyimpan
pengaturan key-value persisten atau sementara. Konfigurasi disimpan dalam format
biner di `/data/adb/ksu/module_configs/<module_id>/` dengan karakteristik
berikut:

## Jenis Konfigurasi

- **Konfigurasi Persisten** (`persist.config`): Bertahan setelah reboot dan
  tetap ada hingga dihapus secara eksplisit atau modul di-uninstall
- **Konfigurasi Sementara** (`tmp.config`): Dihapus secara otomatis selama tahap
  post-fs-data pada setiap boot

Saat membaca konfigurasi, nilai sementara lebih diutamakan daripada nilai
persisten untuk kunci yang sama.

## Menggunakan Konfigurasi dalam Skrip Modul

Semua skrip modul (`post-fs-data.sh`, `service.sh`, `boot-completed.sh`, dll.)
berjalan dengan variabel lingkungan `KSU_MODULE` yang diatur ke ID modul. Anda
dapat menggunakan perintah `ksud module config` untuk mengelola konfigurasi
modul Anda:

```bash
# Get a configuration value
value=$(ksud module config get my_setting)

# Set a persistent configuration value
ksud module config set my_setting "some value"

# Set a temporary configuration value (cleared on reboot)
ksud module config set --temp runtime_state "active"

# Set value from stdin (useful for multiline or complex data)
ksud module config set my_key <<EOF
multiline
text value
EOF

# Or pipe from command
echo "value" | ksud module config set my_key

# Explicit stdin flag
cat file.json | ksud module config set json_data --stdin

# List all configuration entries (merged persist + temp)
ksud module config list

# Delete a configuration entry
ksud module config delete my_setting

# Delete a temporary configuration entry
ksud module config delete --temp runtime_state

# Clear all persistent configurations
ksud module config clear

# Clear all temporary configurations
ksud module config clear --temp
```

## Batas Validasi

Sistem konfigurasi menerapkan batas berikut:

- **Panjang kunci maksimum**: 256 byte
- **Panjang nilai maksimum**: 1MB (1048576 byte)
- **Entri konfigurasi maksimum**: 32 per modul
- **Format kunci**: Harus cocok dengan `^[a-zA-Z][a-zA-Z0-9._-]+$` (sama dengan
  ID modul)
  - Harus dimulai dengan huruf (a-zA-Z)
  - Dapat berisi huruf, angka, titik (`.`), garis bawah (`_`), atau tanda hubung
    (`-`)
  - Panjang minimum: 2 karakter
- **Format nilai**: Tidak ada batasan - dapat berisi karakter UTF-8 apa pun
  termasuk baris baru, karakter kontrol, dll.
  - Disimpan dalam format biner dengan prefiks panjang, memastikan penanganan
    semua data secara aman

## Siklus Hidup

- **Saat boot**: Semua konfigurasi sementara dihapus selama tahap post-fs-data
- **Saat modul di-uninstall**: Semua konfigurasi (baik persisten maupun
  sementara) dihapus secara otomatis
- Konfigurasi disimpan dalam format biner dengan magic number `0x4b53554d`
  ("KSUM") dan validasi versi

## Kasus Penggunaan

Sistem konfigurasi ini ideal untuk:

- **Preferensi pengguna**: Menyimpan pengaturan modul yang dikonfigurasi
  pengguna melalui WebUI atau skrip aksi
- **Flag fitur**: Mengaktifkan/menonaktifkan fitur modul tanpa memasang ulang
- **Status runtime**: Melacak status sementara yang harus direset saat reboot
  (gunakan konfigurasi sementara)
- **Pengaturan instalasi**: Mengingat pilihan yang dibuat selama instalasi modul
- **Data kompleks**: Menyimpan JSON, teks multibaris, data berenkode Base64,
  atau konten terstruktur apa pun (hingga 1MB)

<!-- tip title -->

PRAKTIK TERBAIK

- Gunakan konfigurasi persisten untuk preferensi pengguna yang harus bertahan
  setelah reboot
- Gunakan konfigurasi sementara untuk status runtime atau tombol fitur yang
  harus direset saat boot
- Validasi nilai konfigurasi dalam skrip Anda sebelum menggunakannya
- Gunakan perintah `ksud module config list` untuk men-debug masalah konfigurasi

<!-- /tip -->

## Fitur Lanjutan

Sistem konfigurasi modul menyediakan kunci konfigurasi khusus untuk kasus
penggunaan lanjutan:

### Mengganti Deskripsi Modul {#overriding-module-description}

Anda dapat mengganti field `description` dari `module.prop` secara dinamis
dengan menetapkan kunci konfigurasi `override.description`:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Saat daftar modul diambil, jika konfigurasi `override.description` ada,
konfigurasi itu akan menggantikan deskripsi asli dari `module.prop`. Ini berguna
untuk:
- Menampilkan informasi status dinamis dalam deskripsi modul
- Menampilkan detail konfigurasi runtime kepada pengguna
- Memperbarui deskripsi berdasarkan status modul tanpa memasang ulang

### Mendeklarasikan Fitur yang Dikelola

Modul dapat mendeklarasikan fitur KernelSU mana yang mereka kelola menggunakan
pola konfigurasi `manage.<feature>`. Fitur yang didukung sesuai dengan enum
`FeatureId` internal KernelSU:

**Fitur yang Didukung:**
- `su_compat` - mode kompatibilitas SU
- `kernel_umount` - unmount otomatis oleh kernel

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Cara kerjanya:**
- Keberadaan kunci `manage.<feature>` menunjukkan bahwa modul mengelola fitur
  tersebut
- Nilainya menunjukkan status yang diinginkan: `true`/`1` untuk diaktifkan,
  `false`/`0` (atau nilai lain apa pun) untuk dinonaktifkan
- Untuk berhenti mengelola suatu fitur, hapus kunci konfigurasi sepenuhnya

Fitur yang dikelola diekspos melalui API daftar modul sebagai field
`managedFeatures` (string yang dipisahkan koma). Ini memungkinkan:
- Manajer KernelSU mendeteksi modul mana yang mengelola fitur KernelSU mana
- Pencegahan konflik saat beberapa modul mencoba mengelola fitur yang sama
- Koordinasi yang lebih baik antara modul dan fungsi inti KernelSU

<!-- warning title -->

HANYA FITUR YANG DIDUKUNG

Gunakan hanya nama fitur yang telah ditentukan di atas (`su_compat`,
`kernel_umount`). Nama-nama ini sesuai dengan fitur internal KernelSU yang
sebenarnya. Menggunakan nama fitur lain tidak akan menimbulkan kesalahan tetapi
tidak memiliki fungsi apa pun.

<!-- /warning -->
