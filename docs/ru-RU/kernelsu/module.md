---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Guide to developing KernelSU modules, including module layout, module.prop, the customize.sh installer, boot scripts, soft reboot, and late-load mode.
---

# Руководство по разработке модулей

KernelSU предоставляет механизм модулей, позволяющий добиться эффекта
модификации системного каталога при сохранении целостности системного раздела.
Этот механизм принято называть "бессистемным".

Модульный механизм KernelSU практически аналогичен механизму Magisk. Если вы
знакомы с разработкой модулей Magisk, то разработка модулей KernelSU очень
похожа. Представление модулей ниже можно пропустить, достаточно прочитать
[различия-с-magisk] (difference-with-magisk.md).

<!-- warning title -->

МЕТАМОДУЛЬ ТРЕБУЕТСЯ ТОЛЬКО ДЛЯ МОДИФИКАЦИИ СИСТЕМНЫХ ФАЙЛОВ

KernelSU использует архитектуру [метамодулей](/kernelsu/metamodule) для
монтирования директории `system`. **Только если вашему модулю нужно
модифицировать файлы `/system`** (через директорию `system`), вам необходимо
установить метамодуль (например,
[meta-overlayfs](https://github.com/tiann/KernelSU/releases)). Другие функции
модулей, такие как скрипты, правила sepolicy и system.prop, работают без
метамодуля.

<!-- /warning -->

## WebUI

KernelSU modules support displaying interfaces and interacting with users. See
the [WebUI documentation](/kernelsu/module-webui) for additional details.

## Конфигурация модулей

KernelSU предоставляет встроенную систему конфигурации, которая позволяет
модулям хранить постоянные или временные настройки в формате ключ-значение.
Подробности смотрите в [документации по конфигурации
модулей](/kernelsu/module-config).

## Одноразовые скрипты

ZIP-архив модуля также может быть одноразовым скриптом, который менеджер
KernelSU запускает один раз вместо установки. Подробности смотрите в
[документации по одноразовым скриптам](/kernelsu/module-script).

## Busybox

В комплект поставки KernelSU входит полнофункциональный бинарный файл BusyBox
(включая полную поддержку SELinux). Исполняемый файл находится по адресу
`/data/adb/ksu/bin/busybox`. BusyBox от KernelSU поддерживает переключаемый во
время работы "ASH Standalone Shell Mode". Этот автономный режим означает, что
при запуске в оболочке `ash` BusyBox каждая команда будет напрямую использовать
апплет внутри BusyBox, независимо от того, что задано в качестве `PATH`.
Например, такие команды, как `ls`, `rm`, `chmod` будут **НЕ** использовать то,
что находится в `PATH` (в случае Android по умолчанию это будут
`/system/bin/ls`, `/system/bin/rm` и `/system/bin/chmod` соответственно), а
вместо этого будут напрямую вызывать внутренние апплеты BusyBox. Это
гарантирует, что скрипты всегда будут выполняться в предсказуемом окружении и
всегда будут иметь полный набор команд, независимо от того, на какой версии
Android они выполняются. Чтобы заставить команду _не_ использовать BusyBox,
необходимо вызвать исполняемый файл с полными путями.

Каждый сценарий оболочки, запущенный в контексте KernelSU, будет выполняться в
оболочке BusyBox `ash` с включенным автономным режимом. Для сторонних
разработчиков это касается всех загрузочных скриптов и скриптов установки
модулей.

Для тех, кто хочет использовать эту возможность "Автономного режима" вне
KernelSU, есть два способа включить ее:

1. Установите переменной окружения `ASH_STANDALONE` значение `1`<br>Пример:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Переключитесь с помощью параметров командной
   строки:<br>`/data/adb/ksu/bin/busybox sh -o standalone <script>`

Чтобы убедиться, что все последующие запуски оболочки `sh` также выполняются в
автономном режиме, предпочтительным методом является вариант 1 (и это то, что
KernelSU и менеджер KernelSU используют внутри), поскольку переменные окружения
наследуются вплоть до дочерних процессов.

<!-- tip title -->

отличие от Magisk

KernelSU теперь использует двоичный файл BusyBox, собранный непосредственно из
проекта Magisk. **Спасибо Magisk!** О совместимости скриптов BusyBox в Magisk и
KernelSU можно не беспокоиться: версии BusyBox полностью идентичны.

<!-- /tip -->

## Модули KernelSU

Модуль KernelSU - это папка, размещенная в каталоге `/data/adb/modules` и
имеющая следующую структуру:

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  <--- Папка имеет имя с идентификатором модуля
│   │
│   │      *** Идентификация модуля ***
│   │
│   ├── module.prop         <--- В этом файле хранятся метаданные модуля
│   │
│   │      *** Основное содержимое ***
│   │
│   ├── system              <--- Эта папка будет смонтирована, если skip_mount не существует
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** Флаги состояния ***
│   │
│   ├── skip_mount          <--- Если он существует, то KernelSU НЕ будет монтировать вашу системную папку
│   ├── disable             <--- Если модуль существует, то он будет отключен
│   ├── remove              <--- Если модуль существует, то при следующей перезагрузке он будет удален
│   │
│   │      *** Необязательные файлы ***
│   │
│   ├── post-fs-data.sh     <--- Этот скрипт будет выполняться в post-fs-data
│   ├── service.sh          <--- Этот скрипт будет выполняться в сервисе late_start
|   ├── uninstall.sh        <--- Этот скрипт будет выполнен, когда KernelSU удалит ваш модуль
│   ├── system.prop         <--- Свойства из этого файла будут загружены в качестве системных свойств программой resetprop
│   ├── sepolicy.rule       <--- Дополнительные пользовательские правила sepolicy
│   ├── initrc/             <--- Файлы .rc в этом каталоге будут добавлены в init.rc при загрузке
│   │   ├── myservice.rc
│   │   └── ...
│   │
│   │      *** Автоматически генерируется, НЕЛЬЗЯ создавать или изменять вручную ***
│   │
│   ├── vendor              <--- Символьная ссылка на $MODID/system/vendor
│   ├── product             <--- Символьная ссылка на $MODID/system/product
│   ├── system_ext          <--- Симлинк на $MODID/system/system_ext
│   │
│   │      *** Допускается использование любых дополнительных файлов/папок ***
│   │
│   ├── ...
│   └── ...
|
├── another_module
│   ├── .
│   └── .
├── .
├── .
```

<!-- tip title -->

различия с Magisk

KernelSU не имеет встроенной поддержки Zygisk, поэтому в модуле нет содержимого,
связанного с Zygisk. Однако для поддержки модулей Zygisk можно использовать
[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext). В этом случае содержимое
модуля Zygisk идентично содержимому, поддерживаемому Magisk.

<!-- /tip -->

### module.prop

module.prop - это конфигурационный файл модуля. В KernelSU, если модуль не
содержит этого файла, он не будет распознан как модуль. Формат этого файла
следующий:

```txt
id=<string>
name=<string>
version=<string>
versionCode=<int>
author=<string>
description=<string>
updateJson=<url> (optional)
actionIcon=<path> (optional)
webuiIcon=<path> (optional)
```

- `id` должно соответствовать данному регулярному выражению:
  `^[a-zA-Z][a-zA-Z0-9._-]+$`<br> экс: ✓ `a_module`, ✓ `a.module`, ✓
  `module-101`, ✗ `a module`, ✗ `1_module`, ✗ `-a-module`<br> Это **уникальный
  идентификатор** вашего модуля. Не следует изменять его после публикации.
- `versionCode` должен быть **целым**. Это используется для сравнения версий.
- Другими, не упомянутыми выше, могут быть любые **однострочные** строки.
- Обязательно используйте тип перевода строки `UNIX (LF)`, а не
  `Windows (CR+LF)` или `Macintosh (CR)`.
- `actionIcon` и `webuiIcon` — необязательные пути к изображениям, которые
  используются как значки по умолчанию для ярлыков действия и WebUI модуля в
  менеджере. Эти пути должны быть относительными к корневому каталогу модуля.
  Например, `actionIcon=icon/icon.png` будет интерпретирован как
  `<MODDIR>/icon/icon.png`.

<!-- tip title -->

ДИНАМИЧЕСКОЕ ОПИСАНИЕ

Поле `description` может быть динамически переопределено во время выполнения с
помощью системы конфигурации модулей. Подробности см. в разделе [Переопределение
описания модуля](/kernelsu/module-config#overriding-module-description).

<!-- /tip -->

### Сценарии командной оболочки

Чтобы понять разницу между `post-fs-data.sh` и `Service.sh`, прочитайте раздел
[Boot Scripts](#boot-scripts). Для большинства разработчиков модулей
`service.sh` должно быть достаточно, если вам нужно просто запустить загрузочный
скрипт.

Во всех скриптах вашего модуля используйте `MODDIR=${0%/*}` для получения пути к
базовому каталогу вашего модуля; **НЕ** кодируйте жестко путь к вашему модулю в
скриптах.

<!-- tip title -->

различия с Magisk

С помощью переменной окружения KSU можно определить, выполняется ли сценарий в
KernelSU или в Magisk. Если скрипт выполняется в KernelSU, то это значение будет
равно true.

<!-- /tip -->

<!-- tip title -->

DIFFERENCE WITH KERNELSU

You can use the environment variable `BAKASU` to determine if a script is
running in BakaSU. If running in BakaSU, this value will be set to `true`.

<!-- /tip -->

### каталог `system`

После загрузки системы содержимое этого каталога будет наложено поверх раздела
/system. Это означает, что:

1. Файлы с теми же именами, что и в соответствующем каталоге в системе, будут
   перезаписаны файлами в этом каталоге.
2. Папки с теми же именами, что и в соответствующем каталоге в системе, будут
   объединены с папками в этом каталоге.

ТРЕБОВАНИЕ МЕТАМОДУЛЯ

Директория `system` монтируется только если у вас установлен метамодуль,
предоставляющий функциональность монтирования (например, `meta-overlayfs`).
Метамодуль обрабатывает способ монтирования модулей. См. [Руководство по
метамодулям]{1} для получения дополнительной информации.

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

Если вы хотите удалить файл или папку в исходном каталоге системы, необходимо
создать файл с тем же именем, что и файл/папка, в каталоге модуля с помощью
команды `mknod filename c 0 0`. Таким образом, система overlayfs автоматически
"забелит" этот файл, как если бы он был удален (раздел /system при этом
фактически не изменится).

Вы также можете объявить в `customize.sh` переменную с именем `REMOVE`,
содержащую список каталогов для выполнения операций удаления, и KernelSU
автоматически выполнит команду `mknod <TARGET> c 0 0` в соответствующих
каталогах модуля. Например:

В приведенном выше списке будут выполнены команды
`mknod $MODPATH/system/app/YouTuBe c 0 0` и
`mknod $MODPATH/system/app/Bloatware c 0 0`; при этом `/system/app/YouTube` и
`/system/app/Bloatware` будут удалены после вступления модуля в силу.

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Если вы хотите заменить каталог в системе, то необходимо создать каталог с тем
же путем в каталоге модуля, а затем установить для этого каталога атрибут
`setfattr -n trusted.overlay.opaque -v y <TARGET>`. Таким образом, система
overlayfs автоматически заменит соответствующий каталог в системе (без изменения
раздела /system).

<!-- tip title -->

Вы можете объявить в файле `customize.sh` переменную с именем `REPLACE`,
содержащую список заменяемых каталогов, и KernelSU автоматически выполнит
соответствующие операции в каталоге вашего модуля. Например:

REPLACE=" /system/app/YouTube /system/app/Bloatware "

<!-- /tip -->

В этом списке будут автоматически созданы каталоги `$MODPATH/system/app/YouTube`
и `$MODPATH/system/app/Bloatware`, а затем выполнены команды
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/YouTube` и
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware`. После
вступления модуля в силу каталоги `/system/app/YouTube` и
`/system/app/Bloatware` будут заменены на пустые.

### system.prop

Этот файл имеет тот же формат, что и `build.prop`. Каждая строка состоит из
`[key]=[value]`.

### sepolicy.rule

Если для вашего модуля требуются дополнительные патчи sepolicy, добавьте эти
правила в данный файл. Каждая строка в этом файле будет рассматриваться как
утверждение политики.

### Инъекция initrc {#initrc-injection}

KernelSU предоставляет механизм для внедрения кастомных директив Android Init RC
в системный `init.rc`. Это позволяет модулям регистрировать кастомные службы
Android, устанавливать триггеры свойств или выполнять другие действия на языке
Init без изменения системного раздела.

Во время загрузки модуль ядра KernelSU перехватывает системные вызовы `read()` и
`fstat()`. Когда процесс init Android читает `/system/etc/init/hw/init.rc`,
KernelSU прозрачно добавляет кастомное содержимое RC в конец файла. Процесс init
анализирует эти внедренные директивы точно так же, как исходное содержимое
init.rc.

На стороне пользовательского пространства ksud объединяет все файлы `.rc` из
включенных модулей в один файл `modules.rc`, хранящийся в разделе `/metadata`.
Этот файл автоматически пересоздается всякий раз, когда изменяется состояние
модуля (установка, включение, отключение, удаление и т.д.).

#### Файлы initrc модуля

Создайте подкаталог `initrc/` в каталоге вашего модуля и поместите туда файлы
`.rc`:

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- Файлы должны иметь расширение `.rc`.
- Пока модуль включен, все файлы `.rc` в каталоге `initrc/` будут включены
  (разрешение на выполнение не требуется).
- Файлы обрабатываются в **алфавитном порядке имен файлов** внутри каталога, а
  модули обрабатываются в **алфавитном порядке ID модулей**.

<!-- /tip -->

#### Общие файлы initrc

Помимо файлов RC на уровне модуля, вы можете поместить файлы `.rc` в глобальный
каталог:

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

Общим файлам initrc требуется разрешение на выполнение

В отличие от каталога модуля `initrc/`, файлы в `/data/adb/initrc.d/` **должны
иметь права на выполнение**, чтобы быть включенными. Неисполняемые файлы `.rc`
будут пропущены без уведомления.

<!-- /warning -->

Общие файлы `initrc.d/` обрабатываются до любых файлов RC модулей.

#### Пример

Вот пример файла `.rc`, который регистрирует кастомную службу Android:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Если этот файл помещен в `/data/adb/modules/mymodule/initrc/myservice.rc`, он
зарегистрирует службу с именем `myservice` при загрузке и запустит ее по
достижении `sys.boot_completed=1`.

#### Обновление вручную

Вы можете вручную запустить пересоздание `modules.rc` с помощью следующей
команды (изменения вступят в силу при следующей загрузке):

```sh
ksud initrc refresh
```

<!-- tip -->

- Инъекция initrc происходит очень рано в процессе загрузки (когда init читает
  init.rc), **до** выполнения post-fs-data и любых скриптов модуля.
- Внедренное содержимое RC рассматривается init как часть исходного init.rc,
  поддерживая весь синтаксис языка Android Init (определения служб, триггеры,
  настройки свойств и т.д.).
- Инъекция initrc **недоступна** в **режиме late-load**, поскольку хуки
  системных вызовов в этом режиме не устанавливаются.
- Инъекцию RC модулей можно отключить, передав параметр `--no-custom-rc` при
  патчинге образа с помощью ksud.

<!-- /tip -->

### preinit {#preinit}

A module can run a few actions **before the SELinux policy is loaded and before
init.rc is parsed**, for example to load a kernel module, run a static program
or write procfs/sysfs. Put them in a `preinit/` directory described by
`preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud copies the whole `preinit/` directory of every enabled module to the
`/metadata` partition. On the next boot a runner embedded in the KernelSU kernel
module executes the actions when first stage init hands over to
`/system/bin/init selinux_setup`. At this point `/metadata`, `/system` and
`/vendor` are mounted and `/proc`, `/sys` and `/dev` are available, but there is
no policy, no property service and no ueventd yet. Modules are processed in
alphabetical order of module ID.

#### preinit.conf

One action per line. Lines starting with `#` and empty lines are ignored.
Arguments are separated by blanks; use double quotes to keep blanks in an
argument and `\"` / `\\` for a literal quote or backslash. Variables are **not**
expanded. Relative paths are relative to the module's preinit directory. Lines
are at most 4 KB and the file at most 64 KB.

| Action   | Syntax                            | Meaning                                                                                                                                                                                                                                                         |
| -------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | Load a kernel module. Undefined symbols are looked up in the kernel's kallsyms and bound before `init_module`, so the module may use non-exported symbols; a module that needs no such binding is loaded with `finit_module`. Parameters are joined with spaces |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Run a program and wait for it. A non-zero exit status is a failure. It is killed after 5000 ms by default                                                                                                                                                       |
| `write`  | `write <path> <content>`          | Write `content` to an existing file, without a trailing newline. Meant for procfs/sysfs                                                                                                                                                                         |

Append `?` to an action to ignore its failure. Any other failing action stops
the rest of **this** module; the next module still runs.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Programs started by `exec` run as root with full capabilities and no SELinux
restriction. Their working directory is the module's preinit directory, stdin is
`/dev/null` and stdout/stderr are forwarded to the kernel log line by line with
a `ksu_preinit[<MODID>]:` prefix. The environment contains only `KSU=true`,
`KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` and `PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

LIMITATIONS

- There is no shell: only **statically linked** programs work, `/apex` is not
  mounted yet.
- `/dev` only contains the nodes created by first stage init; ueventd is not
  running.
- The firmware loader has no userspace fallback, firmware must be loadable
  directly from `/vendor/firmware` and similar paths.
- Properties can neither be read nor set.
- Only the vendor modules of first stage are loaded. A `.ko` that depends on
  symbols from vendor_dlkm (loaded in second stage) fails to load.
- Nothing may keep running: all processes left over when preinit ends are
  killed. The whole preinit stage is limited to 30 seconds.
- Changes take effect on the **next boot**; a hot install does not run preinit.
- The directory and `preinit.conf` (and the `.ko` / program files used) must be
  owned by root and not writable by group or others. ksud takes care of this
  when copying.
- ksud keeps the permission bits of each file (minus group/other write). The
  installer sets module files to `0644`, so programs run by `exec` need
  `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` in `customize.sh`.

<!-- /warning -->

#### Space on /metadata

`/metadata` is small (often around 10 MB) and also holds encryption keys and OTA
state. ksud therefore keeps at least 8 MB free and uses at most 4 MB for
preinit. Modules are copied in alphabetical order of module ID; a module that
does not fit is skipped entirely, and the installer prints a warning. Check the
result with:

```sh
ksud module preinit status
```

#### Bootloop protection

Before running any action the runner increments a boot counter, which ksud
clears when boot completes. After 3 boots in a row that did not complete,
preinit is skipped and stays disabled until the preinit content of a module
changes or you run:

```sh
ksud module preinit reset
```

preinit is also not run in charger mode, and safe mode disables all modules,
which removes their preinit content for the next boot. To get out of a bootloop
by hand, delete `/metadata/vold/ksu/preinit` (or
`/metadata/watchdog/ksu/preinit`, `/metadata/ksu/preinit`, whichever exists)
from recovery, or `fastboot boot` the stock image and delete it there.

<!-- tip -->

- preinit is **not available** in **late-load mode** and on devices that do not
  use a two stage init (devices launched with system-as-root before Android 10).
- When the running kernel does not run preinit (late-load mode, `preinit=0`, or
  a kernel built without it), ksud copies nothing to `/metadata` and
  `ksud module preinit status` reports the modules as `unsupported`.
- preinit can be disabled entirely with the `preinit=0` parameter of the
  KernelSU kernel module, which `ksud boot-patch` / `boot-patch-v2` set with
  `--no-preinit`.
- Anyone who can write to `/metadata` can run code this early. Only install
  modules you trust.

<!-- /tip -->

## Установщик модулей

Инсталлятор модуля KernelSU - это модуль KernelSU, упакованный в zip-файл,
который может быть прошит в APP-менеджере KernelSU. Простейший установщик модуля
KernelSU - это просто модуль KernelSU, упакованный в zip-файл.

```txt
module.zip
│
├── customize.sh                       <--- (Необязательно, более подробно позже)
│                                           Этот скрипт будет использоваться в update-binary
├── ...
├── ...  /* Остальные файлы модуля */
│
```

<!-- warning -->

Модуль KernelSU НЕ поддерживается для установки в пользовательское Recovery!!!

<!-- /warning -->

### Персонализация

Если вам необходимо настроить процесс установки модуля, то в качестве опции вы
можете создать в программе установки скрипт с именем `customize.sh`. Этот скрипт
будет _источником_ (не исполняться!) сценария установщика модуля после
извлечения всех файлов и применения стандартных разрешений и secontext. Это
очень удобно, если ваш модуль требует дополнительной настройки в зависимости от
ABI устройства, или вам необходимо установить специальные разрешения/секонтекст
для некоторых файлов модуля.

Если вы хотите полностью контролировать и настраивать процесс установки,
объявите `SKIPUNZIP=1` в файле `customize.sh`, чтобы пропустить все шаги
установки по умолчанию. При этом ваш `customize.sh` будет сам отвечать за
установку.

Сценарий `customize.sh` запускается в оболочке BusyBox `ash` KernelSU с
включенным "Автономным режимом". Доступны следующие переменные и функции:

#### Переменные

- `KSU` (bool): переменная, отмечающая, что скрипт выполняется в окружении
  KernelSU, причем значение этой переменной всегда будет true. Ее можно
  использовать для различения KernelSU и Magisk.
- `BAKASU` (bool): a variable to mark that the script is running in the BakaSU
  environment, and the value of this variable will always be true.
- `KSU_VER` (string): строка версии текущего установленного KernelSU (например,
  `v0.4.0`)
- `KSU_VER_CODE` (int): код версии текущего установленного KernelSU в
  пользовательском пространстве (например, `10672`)
- `KSU_KERNEL_VER_CODE` (int): код версии текущей установленной KernelSU в
  пространстве ядра (например, `10672`)
- `BOOTMODE` (bool): в KernelSU всегда должно быть `true`.
- `MODPATH` (path): путь, по которому должны быть установлены файлы ваших
  модулей
- `TMPDIR` (path): место, где вы можете временно хранить файлы
- `ZIPFILE` (path): установочный zip-архив вашего модуля
- `ARCH` (string): архитектура процессора устройства. Значение: `arm`, `arm64`,
  `x86`, `x64` или `riscv64`.
- `IS64BIT` (bool): `true`, если `$ARCH` имеет значение `arm64`, `x64` или
  `riscv64`.
- `API` (int): уровень API (версия Android) устройства (например, `23` для
  Android 6.0)
- `KSU_UAPI_VER` (int): версия UAPI пользовательского пространства KernelSU
  (ksud) (например, `2`). Эта версия увеличивается при критических изменениях в
  драйвере ядра, и модули могут использовать её для проверки совместимости.
- `KSU_RUNTIME_MODE` (string): текущий режим работы KernelSU. Возможные
  значения: `built-in` (режим GKI, встроен в ядро), `lkm` (загружен как модуль
  ядра при запуске) или `late-load` (загружен как модуль ядра после загрузки).
- `KSU_LATE_LOAD` (int?): если KernelSU загружен с задержкой после загрузки
  системы, значение этой переменной равно `1`; в противном случае переменная не
  устанавливается.
- `KSU_HAS_HOT_INSTALL` (bool): `true` if the installer supports [hot
  install](#hot-install).

<!-- warning -->

В KernelSU MAGISK_VER_CODE всегда равен 25200, а MAGISK_VER всегда равен v25.2.
Пожалуйста, не используйте эти две переменные для определения того, запущен ли
он на KernelSU или нет.

<!-- /warning -->

#### Функции

```txt
ui_print <msg>
    вывести <msg> на консоль
    Избегайте использования 'echo', так как он не будет отображаться в консоли пользовательского recovery

abort <msg>
    вывести сообщение об ошибке <msg> на консоль и завершить установку
    Избегайте использования команды 'exit', так как в этом случае будут пропущены шаги очистки завершения установки

set_perm <target> <owner> <group> <permission> [context]
    если [context] не задан, то по умолчанию используется "u:object_r:system_file:s0".
    Эта функция является сокращением для следующих команд:
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    если [context] не задан, то по умолчанию используется "u:object_r:system_file:s0".
    для всех файлов в <directory> будет вызвана команда:
       set_perm file owner group filepermission context
    для всех каталогов в <directory> (включая себя самого), он вызовет:
       set_perm dir owner group dirpermission context
```

### Hot install {#hot-install}

By default, a newly installed or updated module is staged in
`/data/adb/modules_update` and only takes effect after a reboot. If your module
does not depend on anything that only happens at boot, `customize.sh` can ask
KernelSU to apply it right away:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

The request is evaluated at install time, so the module decides whether a reboot
is needed, for example by only requesting a hot install when the new version
does not change its `system` files.

Once the installer (including `customize.sh` and a metamodule's
`metainstall.sh`) finishes successfully, KernelSU:

1. Replaces `/data/adb/modules/<id>` with the new version. The old directory is
   moved aside and only deleted on the next boot, so processes and mounts still
   using the old version keep working until then.
2. Loads the module's `sepolicy.rule`. Rules are only ever added, so rules
   dropped by the new version stay active until the next reboot.
3. Runs `MODULE_HOT_RUN_SCRIPT`, a path relative to the module directory, the
   same way as boot scripts: in the global mount namespace, with the script's
   directory as the working directory. Its output is shown in the installer,
   stdin is `/dev/null` and `SIGPIPE` is ignored, so background processes are
   not killed when the installer goes away. The installer waits up to 30 seconds
   for it; start long-running services in the background. If the script does not
   exist it is skipped.
4. Leaves no `update` flag behind, so the manager does not ask for a reboot.

The module stays hot installed even if loading `sepolicy.rule` fails or the
script fails or times out; check the installer output.

Like any install, this enables the module even if the previous version was
disabled.

Effective immediately: the module files themselves, WebUI, `action.sh` and the
information in `module.prop`.

Only applied on the next boot: files under `system` and the other partition
directories (mounted by the metamodule), `system.prop`, `initrc`, `preinit`, and
the `post-fs-data.sh`, `post-mount.sh`, `service.sh` and `boot-completed.sh`
stages. They are **not** run during a hot install, but keep running on every
boot as usual. If you need their effect now, do it in `MODULE_HOT_RUN_SCRIPT`,
e.g. by starting your service or calling `resetprop`.

The old version is not stopped for you, and `uninstall.sh` is not run on
updates. If your module runs a daemon, `MODULE_HOT_RUN_SCRIPT` should stop the
old instance before starting the new one.

KernelSU falls back to applying the module on the next reboot, and prints the
reason, when:

- The module being installed is a metamodule.
- The device is in safe mode.
- `MODULE_HOT_RUN_SCRIPT` is not a relative path to a file inside the module
  (symlinks pointing outside the module are rejected).
- The module directory cannot be replaced.

## Загрузочные сценарии

В KernelSU скрипты делятся на два типа в зависимости от режима их работы: режим
post-fs-data и режим late_start service:

- режим post-fs-data
  - Эта стадия является БЛОКИРУЮЩЕЙ. Процесс загрузки приостанавливается до
    завершения выполнения или по истечении 10 секунд.
  - Сценарии запускаются до того, как будут смонтированы какие-либо модули. Это
    позволяет разработчику модулей динамически настраивать свои модули до того,
    как они будут смонтированы.
  - Этот этап происходит до запуска Zygote, что практически означает, что все в
    Android
  - **ПРЕДУПРЕЖДЕНИЕ:** использование `setprop` приведет к блокировке процесса
    загрузки! Вместо этого используйте `resetprop -n <prop_name> <prop_value>`.
  - Запускайте скрипты в этом режиме только в случае необходимости.
- режим обслуживания late_start
  - Эта стадия является НЕБЛОКИРУЮЩЕЙ. Ваш скрипт выполняется параллельно с
    остальным процессом загрузки.
  - **Это рекомендуемый этап для запуска большинства скриптов.**

В KernelSU скрипты запуска делятся на два типа по месту их хранения: общие
скрипты и скрипты модулей:

- Общие скрипты
  - Размещаются в файлах `/data/adb/post-fs-data.d` или `/data/adb/service.d`.
  - Выполняется только в том случае, если скрипт установлен как исполняемый
    (`chmod +x script.sh`)
  - Скрипты в `post-fs-data.d` выполняются в режиме post-fs-data, а скрипты в
    `service.d` - в режиме late_start service.
  - Модули не должны **НЕ** добавлять общие скрипты при установке
- Скрипты модуля
  - Размещаются в отдельной папке модуля
  - Выполняются только в том случае, если модуль включен
  - `post-fs-data.sh` запускается в режиме post-fs-data, а `service.sh` - в
    режиме late_start service.

Все загрузочные скрипты будут выполняться в оболочке BusyBox `ash` от KernelSU с
включенным "Автономным режимом".

### Boot scripts process explanation

The following is the relevant boot process for Android (some parts are omitted),
which includes the operation of KernelSU (with leading asterisks), and can help
you better understand the purpose of these module scripts:

```txt
0. Bootloader (nothing on screen)
load patched boot.img
load kernel:
    - GKI mode: GKI kernel with KernelSU integrated
    - LKM mode: stock kernel
...

1. kernel exec init (OEM logo on screen):
    - GKI mode: stock init
    - LKM mode: exec ksuinit, insmod kernelsu.ko, exec stock init
mount /dev, /dev/pts, /proc, /sys, etc.
  *preinit: before loading SELinux policy, the kernel runs modules' preinit.conf
property-init -> read default props
read init.rc
  *initrc injection: Kernel hook appends KernelSU core RC and module modules.rc to init.rc
...
early-init -> init -> late_init
early-fs
   start vold
fs
  mount /vendor, /system, /persist, etc.
post-fs-data
  *safe mode check
  *execute general scripts in post-fs-data.d/
  *load sepolicy.rule
  *execute metamodule's post-fs-data.sh (if exists)
  *execute module scripts post-fs-data.sh
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pre)load system.prop (same as resetprop -n)
  *execute metamodule's metamount.sh (mounts all modules)
  *execute general scripts in post-mount.d/
  *execute metamodule's post-mount.sh (if exists)
  *execute module scripts post-mount.sh
zygote-start
load_all_props_action
  *execute resetprop (actual set props for resetprop with -n option)
... -> boot
  class_start core
    start-service logd, console, vold, etc.
  class_start main
    start-service adb, netd (iptables), zygote, etc.

2. kernel2user init (ROM animation on screen, start by service bootanim)
*execute general scripts in service.d/
*execute metamodule's service.sh (if exists)
*execute module scripts service.sh
*set props for resetprop without -p option
  **(Zygisk) hook zygote (start zygiskd)
  **(Zygisk) mount zygisksu/module.prop
start system apps (autostart)
...
boot complete (broadcast ACTION_BOOT_COMPLETED event)
*execute general scripts in boot-completed.d/
*execute metamodule's boot-completed.sh (if exists)
*execute module scripts boot-completed.sh

3. User operable (lock screen)
input password to decrypt /data/data
*actual set props for resetprop with -p option
start user apps (autostart)
```

If you're interested in Android Init Language, it's recommended to read its
[documentation](https://android.googlesource.com/platform/system/core/+/master/init/README.md).

## Режим late-load {#soft-reboot}

Помимо стандартного процесса загрузки, описанного выше, KernelSU поддерживает
**режим late-load** для сценариев LKM (загружаемый модуль ядра). В этом режиме
модуль ядра KernelSU загружается **после полной загрузки системы**, а не во
время процесса init.

```txt
ksud soft-reboot:
  1. Reset sys.boot_completed to 0
  2. Run emulated-soft-reboot stage (blocking, up to 5s)
  3. Stop Android userspace services (stop) and wait for them to exit
  4. Run post-fs-data stage (module updates/removals, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Start Android userspace services (start)
  6. Run service stage (non-blocking)
  7. Wait for sys.boot_completed and run boot-completed stage (non-blocking)
```

Because init is not restarted, `preinit` and `initrc` injection do not re-run
during a soft reboot (changes to them take effect on the next full reboot), and
previously loaded `sepolicy.rule` statements remain active in the kernel while
new rules are added.

### Когда происходит late-load?

Late-load запускается командой `ksud late-load`. Эта команда:

Поскольку система уже полностью запущена, некоторые механизмы времени загрузки
недоступны или не нужны.

## Late-load mode {#late-load-mode}

In addition to the standard boot flow described above, KernelSU supports a
**late-load mode** for LKM (Loadable Kernel Module) scenarios. In this mode, the
KernelSU kernel module is loaded **after the system has fully booted**, rather
than during the init process.

### When does late-load happen?

Late-load is triggered by running the `ksud late-load` command. This command:

1. Detects the current KMI version and loads the corresponding `kernelsu.ko`
   from embedded assets.
2. Performs module initialization (SELinux rules, allowlist, features, etc.)
   that would normally happen during boot.

Since the system is already fully running, certain boot-time mechanisms are
unavailable or unnecessary.

### Differences from standard boot

| Behavior                                          | Standard boot |        Late-load mode         |
| ------------------------------------------------- | :-----------: | :---------------------------: |
| Kernel module loaded by init (PID 1)              |      Yes      |    No (loaded after boot)     |
| initrc injection (module `.rc` files to init.rc)  |      Yes      |          Unavailable          |
| preinit (module `preinit/preinit.conf`)           |      Yes      |          Unavailable          |
| kprobe hooks for ksud (execve/read/fstat/input)   |      Yes      |            Skipped            |
| Safe mode detection (volume key)                  |      Yes      |        Always disabled        |
| Boot log capture (logcat/dmesg)                   |      Yes      |            Skipped            |
| Magisk coexistence check                          |      Yes      |            Skipped            |
| `post-fs-data` event reported to kernel           |      Yes      |            Skipped            |
| `boot-completed` event reported to kernel         |      Yes      |   Set directly during init    |
| `post-fs-data.sh` / `post-fs-data.d/` scripts     |      Yes      | Replaced by `late-load` stage |
| `system.prop` loading                             |      Yes      |              Yes              |
| OverlayFS mount (metamodule)                      |      Yes      |              Yes              |
| `post-mount.sh` / `post-mount.d/` scripts         |      Yes      |              Yes              |
| `service.sh` / `service.d/` scripts               |      Yes      |              Yes              |
| `boot-completed.sh` / `boot-completed.d/` scripts |      Yes      |              Yes              |
| `KSU_LATE_LOAD` environment variable              |    Not set    |          Set to `1`           |
| Kernel info flag `0x4`                            |    Not set    |              Set              |

### Script execution order

In late-load mode, the script execution order is:

```txt
ksud late-load:
  1. Load kernelsu.ko (if not already loaded)
  2. Extract binaries, handle module updates, load SELinux rules, init features
  3. Execute late-load.d/ and module late-load scripts (blocking)
  4. Load system.prop (resetprop -n)
  5. Execute metamodule mount script (OverlayFS)
  6. Execute post-mount.d/ and module post-mount.sh (blocking)
  7. Execute service.d/ and module service.sh (non-blocking)
  8. Execute boot-completed.d/ and module boot-completed.sh (non-blocking)
```

### Late-load specific scripts

Modules can provide a `late-load.sh` script that runs **only** in late-load
mode, as a replacement for `post-fs-data.sh`. This script runs before OverlayFS
mounting, similar to `post-fs-data.sh` in the standard flow.

Additionally, general scripts can be placed in `/data/adb/late-load.d/` to run
during this stage.

### Detecting late-load mode in scripts

Modules can detect late-load mode by checking the `KSU_LATE_LOAD` environment
variable:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

This allows modules to adjust their behavior accordingly, for example skipping
operations that are only needed during early boot.
