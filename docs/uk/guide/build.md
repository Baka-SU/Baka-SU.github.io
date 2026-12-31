---
sidebar: { "label": "Збирання ядра BakaSU", "order": 10, "group": "Початок роботи", "collapsed": true }
description: Як інтегрувати BakaSU у своє ядро.
---

# Як інтегрувати BakaSU {#introduction}

<!-- info -->

::: info This document is adapted from the [KernelSU Official
Documentation](https://kernelsu.org). :::

<!-- /info -->

BakaSU можна інтегрувати в ядра GKI та non-GKI. Наразі він підтримує ядра аж до
<mark>**версії 3.4**</mark> і теоретично може підтримувати старіші версії.

Через **фрагментацію** ядер non-GKI ми не маємо універсального способу їх
збирання; тому ми не можемо надати boot.img для non-GKI. Однак ви можете
самостійно зібрати ядро з інтегрованим BakaSU.

Спершу ви повинні мати змогу зібрати завантажуване ядро з вихідного коду ядра.
Якщо ядро не має відкритого вихідного коду, то запустити BakaSU на вашому
пристрої буде складно.

Якщо ви можете зібрати завантажуване ядро, ви можете додати BakaSU до свого
ядра, дотримуючись цього посібника.

## Зберіть своє перше ядро {#build-first-kernel}

<!-- warning -->

::: warning This section applies only to GKI devices. :::

<!-- /warning -->

### Синхронізуйте вихідний код ядра {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

Файл `<kernel_manifest.xml>` — це маніфест, який однозначно ідентифікує збірку,
що дає змогу зробити її відтворюваною. Для цього вам слід завантажити файл
маніфесту з [випусків
GKI](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Почніть збирання {#start-building}

Спершу ознайомтеся з [Поясненням щодо збирання
ядер](https://source.android.com/docs/setup/build/building-kernels).

Наприклад, щоб зібрати образ ядра `aarch64`:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Не забудьте додати прапорець `LTO=thin`; інакше збирання може завершитися
помилкою, якщо на вашому комп'ютері менше 24 ГБ пам'яті.</mark>

<!-- tip -->

::: tip

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Збирання ядра з інтегрованим BakaSU {#build-kernel-with-bakasu}

Спершу додайте BakaSU до дерева вихідного коду ядра:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Виберіть **один** із наведених режимів хуків, щоб інтегрувати BakaSU у своє
ядро:

<!-- danger -->

::: danger The three hook modes are mutually exclusive. Do not enable more than
one. :::

<!-- /danger -->

### Режими хуків {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Це стандартний режим хуків BakaSU. Upstream KernelSU представив цю зміну [22
березня 2026
року](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
і використовує її за замовчуванням від
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). Він
використовує tracepoint-точки GKI для перенаправлення системних викликів, тож
вам не потрібно вставляти хуки у вихідний код ядра вручну.

Цей режим гарантовано сумісний лише з **ядрами GKI 2.0 на Linux 5.10 або
новіших** на `arm64-v8a` або `x86_64`. Самої лише версії ядра недостатньо. Для
ядер non-GKI, GKI 1.0 або 32-бітних ARM використовуйте ручні хуки, описані
нижче.

Увімкніть ці опції в `defconfig` вашого пристрою:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Ручні хуки {#manual-hook}

Увімкніть ці опції в `defconfig` вашого пристрою:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Потім додайте [хуки BakaSU](manual-integrate.md) до свого ядра й перезберіть
його.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS **більше не підтримується** для ядер non-GKI. Якщо ви хочете
використовувати SUSFS на ядрі non-GKI, вручну перенесіть патчі з гілки
`gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

::: danger BakaSU's SUSFS part of the kernel code is **updated from the SUSFS
repository**. If you encounter build errors or boot problems, please CHECK the
update log of the SUSFS repository FIRST.

If you are sure that BakaSU's SUSFS kernel code has not been updated, please
report this issue to BakaSU. :::

<!-- /danger -->

Увімкніть ці опції в `defconfig` вашого пристрою:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Потім у [репозиторії SUSFS](https://gitlab.com/simonpunk/susfs4ksu) виберіть
гілку, що відповідає версії вашого ядра, і застосуйте **патчі на боці ядра**, як
описано; після внесення змін перезберіть ядро.
