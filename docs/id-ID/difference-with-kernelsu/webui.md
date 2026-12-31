---
sidebar: { group: "Perbedaan dengan KernelSU", order: 9 }
description: Sesuaikan WebUI modul KernelSU ke Wear OS dengan deteksi jam tangan, pengaturan tampilan, dan API masukan rotary milik BakaSU.
---

# WebUI

BakaSU memperluas [WebUI modul KernelSU](/kernelsu/module-webui/) dengan empat
helper JavaScript untuk Wear OS. Anda dapat menggunakan `webroot/index.html`
yang sama di ponsel dan jam tangan. Pilih tata letak berdasarkan **di mana WebUI
ditampilkan**, bukan di mana modul dipasang.

## Deteksi jam tangan lokal {#detect-watch}

`isRunningInWearOS()` mengembalikan `true` hanya ketika WebUI berjalan langsung
di jam tangan Wear OS. Fungsi ini mengembalikan `false` di ponsel, termasuk saat
ponsel menampilkan modul jam tangan dari jarak jauh. Fungsi ini juga
mengembalikan `false` jika manajer tidak memiliki API ini.

Helper di halaman ini berasal dari [pustaka JavaScript
BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). [Pustaka
`kernelsu` upstream](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
tidak mengekspor helper tersebut. Jika Anda menggunakan pustaka upstream, Anda
dapat memeriksa langsung jembatan JavaScript manajer:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Sesuaikan dengan tampilan {#environment}

`getWearOSEnvironmentInfo()` mengembalikan `null` di luar WebUI jam tangan lokal
atau jika API tidak tersedia. Jika tidak, fungsi ini mengembalikan objek dengan
field berikut:

| Bidang      | Keterangan                                                                   |
| ----------- | ---------------------------------------------------------------------------- |
| `version`   | Versi format data lingkungan, saat ini `1`.                                  |
| `scale`     | Faktor skala halaman saat ini. `1` berarti ukuran asli.                      |
| `round`     | `true` untuk layar bulat. Jauhkan kontrol penting dari sudut layar.          |
| `hourCycle` | Format waktu jam tangan: `h12` untuk jam 12 jam atau `h23` untuk jam 24 jam. |

Baca nilai awal saat halaman dibuka. Ketika nilai berubah, manajer mengirimkan
`wear-environment-change` pada `window` dengan objek yang diperbarui di
`event.detail`.

Contoh di bawah ini menggunakan jembatan secara langsung. Berbeda dengan helper,
`wearWebUi.getWearOSEnvironmentInfo()` mengembalikan string JSON. Uraikan sekali
saja; event-nya sudah berisi objek.

```javascript
function updateLayout(info) {
  document.documentElement.classList.toggle('round', info.round);
}

const snapshot = window.wearWebUi?.getWearOSEnvironmentInfo?.();
if (snapshot) {
  updateLayout(JSON.parse(snapshot));
  window.addEventListener('wear-environment-change', event => {
    updateLayout(event.detail);
  });
}
```

```css
.round main {
  padding-inline: 15%;
}
```

## Kontrol penskalaan halaman {#scaling}

BakaSU mengaktifkan penskalaan halaman secara default pada jam tangan. Jika tata
letak Anda sudah pas di jam tangan pada ukuran asli, panggil
`setScaleForWebViewEnable(false)`. Ini menetapkan skala ke `1` dan
menyembunyikan kontrol ukuran halaman tanpa mengubah zoom teks. Teruskan `true`
atau hilangkan argumen **saat menggunakan helper** untuk memulihkan penskalaan.

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Reset masukan rotary {#rotary}

Setelah menutup panel yang dapat digulir, panggil `resetRotaryTarget()` untuk
mengarahkan gulir crown atau bezel berikutnya ke tengah viewport. Ini mereset
target masukan, bukan posisi gulir halaman.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Kedua helper kontrol tidak melakukan apa pun di ponsel, di tampilan pendamping
jarak jauh, atau ketika manajer tidak memiliki API yang sesuai.
