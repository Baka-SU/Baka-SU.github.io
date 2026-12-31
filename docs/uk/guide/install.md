---
description: "Виберіть правильний APK BakaSU Manager для свого пристрою, порівняйте способи встановлення LKM і AnyKernel3 та дізнайтеся, як вручну пропатчити boot.img."
sidebar: { "label": "Встановлення", "order": 0, "group": "Початок роботи", "collapsed": false }
---

# Встановлення BakaSU {#install}

<!-- tip -->

::: tip We assume you already have basic firmware flashing skills and bricking
recovery knowledge, so this section of the documentation will not be overly
detailed. :::

<!-- /tip -->

## Отримати менеджер {#Get-manager}

Остання версія менеджера з випусків: [![Останній
випуск](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

::: tip Besides,you can obtain the manager currently under development via
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
or
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link allows downloading files without logging into a GitHub account.)
:::

<!-- /tip -->

<!-- warning -->

::: warning Except for the **main** branch, all other branches are testing
branches. Unless requested, please do not provide any feedback when working with
these branches. :::

<!-- /warning -->

### Файли менеджера {#manager-files}

Артефакти випусків BakaSU мають певні позначки в назвах файлів, як показано
нижче:

- `arm64` (без `wear`) рекомендується для **більшості пристроїв**.
- `-wear` — це менеджер для носимих пристроїв (Wear OS). Не використовуйте
  версію `-wear` для пристроїв, які не є носимими.
- `universal` — це універсальний APK, сумісний з усіма підтримуваними
  архітектурами. Однак його розмір значно більший, ніж у збірок для конкретних
  архітектур, тому рекомендується завантажити APK, що відповідає архітектурі
  вашого пристрою.

## Встановлення {#Installation}

BakaSU пропонує такі два способи встановлення:

### Встановлення LKM {#LKM}

<!-- tip -->

::: tip This part has been moved to [this page](./install/gki.md#lkm). :::

<!-- /tip -->

### Встановлення ядра GKI2/GKI1/Non-GKI (AnyKernel3) {#builtin}

Хоча BakaSU Manager має вбудований спосіб встановлення `AnyKernel3`, ця опція не
відображатиметься, якщо менеджер **НЕ** має ROOT-доступу. Можливо, вам
доведеться виконати наведені нижче кроки, щоб увімкнути його

1. Прошейте AnyKernel3 після встановлення LKM, щоб надати root-доступ.

2. Використання `magiskboot` для ручного патчингу boot.img.

#### Пропатчте boot.img вручну {#manual-patch-boot}

<!-- info title -->

::: info Note This part picked from [KernelSU official Documentation]{1} :::

The official build of `magiskboot` can only run on Android devices, if you want
to run it on PC, you can try the second option.

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

Офіційна збірка `magiskboot` може працювати лише на пристроях Android; якщо ви
хочете запустити її на ПК, можете спробувати другий варіант.

##### Підготовка

1. Отримайте стоковий `boot.img` вашого пристрою. Його можна отримати у
   виробника пристрою. Можливо, вам знадобиться
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Розпакуйте пакет AnyKernel3 і отримайте файл `Image` — це файл ядра KernelSU.

##### Використання magiskboot на пристроях Android {#using-magiskboot-on-Android-devices}

1. Завантажте останній Magisk із [GitHub
   Releases](https://github.com/topjohnwu/Magisk/releases).
2. Перейменуйте `Magisk-*(version).apk` на `Magisk-*.zip` і розпакуйте його.
3. Надішліть `Magisk-*/lib/arm64-v8a/libmagiskboot.so` на пристрій через ADB:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Надішліть стоковий boot.img і Image з AnyKernel3 на свій пристрій.
5. Увійдіть в оболонку ADB, перейдіть до каталогу `cd /data/local/tmp/`, а потім
   виконайте `chmod +x magiskboot`
6. Увійдіть в оболонку ADB, перейдіть до каталогу `cd /data/local/tmp/` і
   виконайте `./magiskboot unpack boot.img`, щоб розпакувати `boot.img`; ви
   отримаєте файл `kernel` — це ваше стокове ядро.
7. Замініть `kernel` на `Image`, виконавши команду: `mv -f Image kernel`.
8. Виконайте `./magiskboot repack boot.img`, щоб перепакувати boot-образ; ви
   отримаєте файл `new-boot.img`, прошейте його на пристрій через fastboot.

##### Використання magiskboot на ПК з Windows/macOS/Linux {#using-magiskboot-on-PC}

1. Завантажте відповідний двійковий файл `magiskboot` для вашої ОС із
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Підготуйте стоковий `boot.img` і `Image` на своєму ПК.
3. Виконайте `chmod +x magiskboot`.
4. Перейдіть до відповідного каталогу, виконайте `./magiskboot unpack boot.img`,
   щоб розпакувати `boot.img`; ви отримаєте файл `kernel` — це ваше стокове
   ядро.
5. Замініть `kernel` на `Image`, виконавши команду: `mv -f Image kernel`.
6. Виконайте `./magiskboot repack boot.img`, щоб перепакувати boot-образ; ви
   отримаєте файл `new-boot.img`, прошийте його на пристрій через fastboot.

<!-- info -->

::: info Official `magiskboot` can run in `Linux` environments normally, if
you're a Linux user, you can use the official build. :::

<!-- /info -->
