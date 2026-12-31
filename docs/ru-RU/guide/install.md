---
description: "Выберите подходящий APK BakaSU Manager для вашего устройства, сравните методы установки LKM и AnyKernel3 и узнайте, как вручную пропатчить boot.img."
sidebar: { "label": "Установка", "order": 0, "group": "Начало работы", "collapsed": false }
---

# Установка BakaSU {#install}

<!-- tip -->

Мы предполагаем, что у вас уже есть базовые навыки прошивки и опыт
восстановления после «окирпичивания», поэтому этот раздел документации не будет
излишне подробным.

<!-- /tip -->

## Получите менеджер {#Get-manager}

Последняя стабильная версия менеджера: [![Последний
релиз](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

Кроме того, вы можете получить находящийся в разработке менеджер через
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
или
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link позволяет скачивать файлы без входа в учётную запись GitHub.)

<!-- /tip -->

<!-- warning -->

За исключением ветки **main**, все остальные ветки являются тестовыми. Если вас
об этом не просили, пожалуйста, не оставляйте отзывы при работе с этими ветками.

<!-- /warning -->

### Файлы менеджера {#manager-files}

Артефакты релизов BakaSU имеют в имени файла следующие обозначения:

- `arm64` (без `wear`) рекомендуется для **большинства устройств**.
- `-wear` — это менеджер для носимых устройств (Wear OS). Не используйте версию
  `-wear` на устройствах, не являющихся носимыми.
- `universal` — универсальный APK, совместимый со всеми поддерживаемыми
  архитектурами. Однако его размер значительно больше, чем у сборок для
  конкретной архитектуры, поэтому рекомендуется скачать APK, соответствующий
  архитектуре вашего устройства.

## Установка {#Installation}

BakaSU предлагает следующие два способа установки:

### Установка LKM {#LKM}

<!-- tip -->

Этот раздел был перенесён на [эту страницу](./install/gki.md#lkm).

<!-- /tip -->

### Установка ядра GKI2/GKI1/Non-GKI (AnyKernel3) {#builtin}

Хотя в BakaSU Manager есть встроенный метод установки `AnyKernel3`, этот пункт
не будет отображаться, если у менеджера **НЕТ** доступа ROOT. Возможно, вам
потребуется выполнить следующие шаги, чтобы включить его

1. Прошейте AnyKernel3 после установки LKM, чтобы предоставить root.

2. Использование `magiskboot` для ручного патчинга boot.img.

#### Пропатчить boot.img вручную {#manual-patch-boot}

<!-- info title -->

Примечание

Этот раздел взят из [официальной документации KernelSU](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

Официальная сборка `magiskboot` может работать только на Android-устройствах;
если вы хотите запустить её на компьютере, попробуйте второй вариант.

##### Подготовка

1. Получите стоковый `boot.img` вашего устройства. Его можно получить у
   производителя устройства. Возможно, вам понадобится
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Распакуйте пакет AnyKernel3 и извлеките файл `Image` — файл ядра KernelSU.

##### Использование magiskboot на Android-устройствах {#using-magiskboot-on-Android-devices}

1. Скачайте последнюю версию Magisk из [GitHub
   Releases](https://github.com/topjohnwu/Magisk/releases).
2. Переименуйте `Magisk-*(version).apk` в `Magisk-*.zip` и распакуйте его.
3. Перенесите `Magisk-*/lib/arm64-v8a/libmagiskboot.so` на устройство через ADB:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Перенесите стоковый boot.img и Image из AnyKernel3 на устройство.
5. Войдите в оболочку ADB, перейдите в каталог `cd /data/local/tmp/`, затем
   выполните `chmod +x magiskboot`
6. Войдите в оболочку ADB, перейдите в каталог `cd /data/local/tmp/`, выполните
   `./magiskboot unpack boot.img`, чтобы распаковать `boot.img`; вы получите
   файл `kernel` — это ваше стоковое ядро.
7. Замените `kernel` на `Image`, выполнив команду: `mv -f Image kernel`.
8. Выполните `./magiskboot repack boot.img`, чтобы перепаковать загрузочный
   образ; вы получите файл `new-boot.img`, прошейте его на устройство через
   fastboot.

##### Использование magiskboot на ПК с Windows/macOS/Linux {#using-magiskboot-on-PC}

1. Скачайте соответствующий бинарный файл `magiskboot` для вашей ОС из
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Подготовьте стоковый `boot.img` и `Image` на компьютере.
3. Выполните `chmod +x magiskboot`.
4. Перейдите в соответствующий каталог, выполните
   `./magiskboot unpack boot.img`, чтобы распаковать `boot.img`; вы получите
   файл `kernel` — это ваше стоковое ядро.
5. Замените `kernel` на `Image`, выполнив команду: `mv -f Image kernel`.
6. Выполните `./magiskboot repack boot.img`, чтобы перепаковать загрузочный
   образ; вы получите файл `new-boot.img`, прошейте его на устройство через
   fastboot.

<!-- info -->

Официальная сборка `magiskboot` нормально работает в средах `Linux`; если вы
пользователь Linux, можете использовать официальную сборку.

<!-- /info -->
