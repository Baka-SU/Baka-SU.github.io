---
sidebar: { "label": "Сборка ядра BakaSU", "order": 10, "group": "Начало работы", "collapsed": true }
description: Как интегрировать BakaSU в ваше ядро.
---

# Как интегрировать BakaSU {#introduction}

<!-- info -->

Этот документ адаптирован из [официальной документации
KernelSU](https://kernelsu.org).

<!-- /info -->

BakaSU можно интегрировать в ядра GKI и non-GKI. В настоящее время
поддерживаются ядра вплоть до <mark>**версии 3.4**</mark>, и теоретически
возможна поддержка более старых версий.

Из-за **фрагментации** ядер non-GKI у нас нет универсального способа их сборки,
поэтому мы не можем предоставить boot.img для non-GKI. Однако вы можете
самостоятельно собрать ядро со встроенным BakaSU.

Сначала вам нужно уметь собирать загрузочное ядро из исходного кода. Если
исходный код ядра закрыт, запустить BakaSU на вашем устройстве будет сложно.

Если вы умеете собирать загрузочное ядро, можете добавить BakaSU в своё ядро,
следуя этому руководству.

## Соберите своё первое ядро {#build-first-kernel}

<!-- warning -->

Этот раздел относится только к устройствам GKI.

<!-- /warning -->

### Синхронизируйте исходный код ядра {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

Файл `<kernel_manifest.xml>` — это манифест, который однозначно идентифицирует
сборку и позволяет сделать её воспроизводимой. Для этого скачайте файл манифеста
из [сборок
GKI](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Начните сборку {#start-building}

Сначала ознакомьтесь с разделом [Сборка
ядер](https://source.android.com/docs/setup/build/building-kernels).

Например, чтобы собрать образ ядра `aarch64`:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Не забудьте добавить флаг `LTO=thin`; иначе сборка может завершиться
ошибкой, если на компьютере меньше 24 ГБ памяти.</mark>

<!-- tip -->

Начиная с Android 13, ядро собирается с помощью `bazel`:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Соберите ядро со встроенным BakaSU {#build-kernel-with-bakasu}

Сначала добавьте BakaSU в дерево исходного кода ядра:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Выберите **один** из следующих режимов хуков для интеграции BakaSU в ваше ядро:

<!-- danger -->

Три режима хуков взаимоисключающие. Не включайте более одного.

<!-- /danger -->

### Режимы хуков {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Это режим хуков BakaSU по умолчанию. Вышестоящий KernelSU ввёл это изменение [22
марта 2026
года](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
и использует его по умолчанию начиная с
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). Он использует
tracepoint GKI для перенаправления системных вызовов, поэтому вам не нужно
вручную вставлять хуки в исходный код ядра.

Этот режим гарантированно совместим только с **ядрами GKI 2.0 на Linux 5.10 или
новее** на `arm64-v8a` или `x86_64`. Одной лишь версии ядра недостаточно. Для
non-GKI, GKI 1.0 или 32-битных ядер ARM используйте ручные хуки, описанные ниже.

Включите эти параметры в `defconfig` вашего устройства:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Ручные хуки {#manual-hook}

Включите эти параметры в `defconfig` вашего устройства:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Затем добавьте [хуки BakaSU](manual-integrate.md) в ядро и пересоберите его.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS **больше не поддерживается** для ядер non-GKI. Если вы хотите использовать
SUSFS на ядре non-GKI, вручную портируйте патчи из ветки `gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

Часть кода ядра BakaSU, отвечающая за SUSFS, **обновляется из репозитория
SUSFS**. Если вы столкнулись с ошибками сборки или проблемами загрузки, СНАЧАЛА
ПРОВЕРЬТЕ журнал обновлений репозитория SUSFS.

Если вы уверены, что код SUSFS в ядре BakaSU не обновлялся, сообщите об этой
проблеме в BakaSU.

<!-- /danger -->

Включите эти параметры в `defconfig` вашего устройства:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Затем в [репозитории SUSFS](https://gitlab.com/simonpunk/susfs4ksu) выберите
ветку, соответствующую версии вашего ядра, и примените **патчи для ядра**
согласно инструкции; после внесения изменений пересоберите ядро.
