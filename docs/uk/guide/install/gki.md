---
description: "Встановіть BakaSU на пристрій GKI, пропатчивши правильний boot-образ за допомогою BakaSU Manager або онлайн-патчера, а потім прошивши його в потрібний розділ."
sidebar:
  { "label": "Типові пристрої GKI", "order": 0, "group": "Початок роботи", "parent": "/guide/install" }
---

# Типові пристрої GKI

Ця сторінка описує процес встановлення BakaSU для типових пристроїв GKI.

Перш ніж почати, визначте версію ядра пристрою та KMI, а потім прочитайте
[загальний посібник із встановлення](/guide/install).

## Встановлення LKM {#lkm}

Після встановлення BakaSU Manager натисніть `Not Installed`, щоб відкрити екран
встановлення, а потім виберіть **Патчинг/встановлення LKM**.

Виберіть образ `boot`, `init_boot` або `vendor_boot`, що відповідає встановленій
прошивці. Менеджер вибирає файл LKM за системним KMI, патчить образ і записує
`KernelSU_patched_*.img` до каталогу завантажень.

<!-- info title -->

::: info Tips Devices that require `vendor_boot` patching are quite rare, so
normally only the `init_boot` file needs to be patched. :::

Flash the patched image to its corresponding partition, reboot, and open the
Manager again to confirm the installation status.

<!-- /info -->

::: info Tip We also provide an online tool for patching `init_boot`, `boot`, or
`vendor_boot`. :::

<!-- info title -->

Порада

Ми також надаємо онлайн-інструмент для патчингу `init_boot`, `boot` або
`vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Образ і цільовий розділ мають відповідати один одному. Перед прошиванням зробіть
резервну копію важливих даних і підготуйте стокові образи та засоби відновлення.

<!-- /warning -->

## Встановлення GKI {#built-in}

Див. [документацію
Google](https://source.android.com/docs/setup/build/building-kernels) і
[посібник зі збирання BakaSU](/guide/build/#introduction), щоб дізнатися більше.
