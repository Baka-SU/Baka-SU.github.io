---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: モジュール構成、module.prop、customize.sh インストーラー、起動スクリプト、ソフトリブート、レイトロードモードなど、KernelSU モジュールの開発ガイドです。
---

# モジュールのガイド

KernelSU
はシステムパーティションの整合性を維持しながら、システムディレクトリを変更する効果を実現するモジュール機構を提供します。この機構は一般に「システムレス」と呼ばれています。

KernelSU のモジュール機構は、Magisk とほぼ同じです。Magisk のモジュール開発に慣れている方であれば、KernelSU
のモジュール開発も簡単でしょう。その場合は以下のモジュールの紹介は読み飛ばして、[Magisk
との違い](/kernelsu/difference-with-magisk)の内容だけ読めばOKです。

<!-- warning title -->

METAMODULE はシステムファイル変更時のみ必要

KernelSU は [metamodule](/kernelsu/metamodule) アーキテクチャを使用して `system`
ディレクトリをマウントします。**モジュールが `/system` ファイルを変更する必要がある場合のみ**（`system`
ディレクトリ経由で）、metamodule
([meta-overlayfs](https://github.com/tiann/KernelSU/releases)など)
をインストールする必要があります。スクリプト、sepolicy ルール、system.propなどの他のモジュール機能は metamodule
なしで動作します。

<!-- /warning -->

## WebUI

KernelSU modules support displaying interfaces and interacting with users. See
the [WebUI documentation](/kernelsu/module-webui) for more information.

## モジュール設定

KernelSU
は、モジュールが永続的または一時的なキー値設定を保存できる組み込みの設定システムを提供します。詳細については、[モジュール設定ドキュメント](/kernelsu/module-config)を参照してください。

## ワンショットスクリプト

モジュール ZIP は、KernelSU
マネージャーがインストールせずに一度だけ実行するワンショットスクリプトにすることもできます。詳細については、[ワンショットスクリプトのドキュメント](/kernelsu/module-script)を参照してください。

## Busybox

KernelSU には、機能的に完全な Busybox バイナリ (SELinux の完全サポートを含む) が同梱されています。実行ファイルは
`/data/adb/ksu/bin/busybox` に配置されています。KernelSU の Busybox はランタイムに切り替え可能な「ASH
スタンドアローンシェルモード」をサポートしています。このスタンドアロンモードとは、Busybox の `ash` シェルで実行する場合 `PATH`
として設定されているものに関係なく、すべてのコマンドが Busybox 内のアプレットを直接使用するというものです。たとえば、`ls`、`rm`、`chmod`
などのコマンドは、`PATH` にあるもの（Android の場合、デフォルトではそれぞれ `/system/bin/ls`,
`/system/bin/rm`, `/system/bin/chmod`）ではなく、直接 Busybox
内部のアプレットを呼び出すことになります。これにより、スクリプトは常に予測可能な環境で実行され、どの Android
バージョンで実行されていても常にコマンドを利用できます。Busybox
を使用しないコマンドを強制的に実行するには、フルパスで実行ファイルを呼び出す必要があります。

KernelSU のコンテキストで実行されるすべてのシェルスクリプトは、Busybox の `ash`
シェルでスタンドアロンモードが有効な状態で実行されます。サードパーティの開発者に関係するものとしては、すべてのブートスクリプトとモジュールのインストールスクリプトが含まれます。

この「スタンドアロンモード」機能を KernelSU 以外で使用したい場合、2つの方法で有効にできます：

1. 環境変数 `ASH_STANDALONE` を `1` にする<br>例:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. コマンドラインのオプションで変更する:<br>`/data/adb/ksu/bin/busybox sh -o standalone <script>`

環境変数が子プロセスに継承されるため、その後に実行されるすべての `sh` シェルもスタンドアロンモードで実行されるようにするにはオプション 1
が望ましい方法です（KernelSU と KernelSU Managerが内部的に使用しているのもこちらです）。

<!-- tip title -->

Magisk との違い

KernelSU の BusyBox は現在、Magisk プロジェクトから直接ビルドされたバイナリを使用しています。**Magisk に感謝します！**
両者の BusyBox はまったく同じなので、Magisk と KernelSU の間でスクリプトの互換性を心配する必要はありません。

<!-- /tip -->

## KernelSU モジュール

KernelSU モジュールは、`/data/adb/modules` に配置された以下の構造を持つフォルダーです：

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  <--- フォルダの名前はモジュールの ID で付けます
│   │
│   │      *** モジュールの ID ***
│   │
│   ├── module.prop         <--- このファイルにモジュールのメタデータを保存します
│   │
│   │      *** メインコンテンツ ***
│   │
│   ├── system              <--- skip_mount が存在しない場合、このフォルダがマウントされます
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** ステータスフラグ ***
│   │
│   ├── skip_mount          <--- 存在する場合、KernelSU はシステムフォルダをマウントしません
│   ├── disable             <--- 存在する場合、モジュールは無効化されます
│   ├── remove              <--- 存在する場合、次の再起動時にモジュールが削除されます
│   │
│   │      *** 任意のファイル ***
│   │
│   ├── post-fs-data.sh     <--- このスクリプトは post-fs-data で実行されます
│   ├── service.sh          <--- このスクリプトは late_start サービスで実行されます
|   ├── uninstall.sh        <--- このスクリプトは KernelSU がモジュールを削除するときに実行されます
│   ├── system.prop         <--- このファイルのプロパティは resetprop によってシステムプロパティとして読み込まれます
│   ├── sepolicy.rule       <--- カスタム SEPolicy ルールを追加します
│   ├── initrc/             <--- このディレクトリ内の .rc ファイルは起動時に init.rc に挿入されます
│   │   ├── myservice.rc
│   │   └── ...
│   │
│   │      *** 自動生成されるため、手動で作成または変更しないでください ***
│   │
│   ├── vendor              <--- $MODID/system/vendor へのシンボリックリンク
│   ├── product             <--- $MODID/system/product へのシンボリックリンク
│   ├── system_ext          <--- $MODID/system/system_ext へのシンボリックリンク
│   │
│   │      *** その他のファイル/フォルダの追加も可能です ***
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

Magisk との違い

KernelSU は Zygisk をビルトインでサポートしていないため、モジュール内に Zygisk に関連するコンテンツは存在しません。
しかし、[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) をインストールすれば Zygisk
モジュールを使えます。その場合の Zygisk モジュールのコンテンツは Magisk と同じです。

<!-- /tip -->

### module.prop

module.prop はモジュールの設定ファイルです。KernelSU
ではこのファイルを含まないモジュールは、モジュールとして認識されません。このファイルの形式は以下の通りです：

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

- `id` はこの正規表現に一致していなければいけません: `^[a-zA-Z][a-zA-Z0-9._-]+$`<br> 例: ✓ `a_module`,
  ✓ `a.module`, ✓ `module-101`, ✗ `a module`, ✗ `1_module`, ✗ `-a-module`<br>
  これはモジュールの**ユニークな ID** です。公開後は変更しないでください。
- `versionCode` は **integer** です。バージョンの比較に使います。
- 他のものには**単一行** の文字であれば何でも使えます。
- 改行文字は `UNIX (LF)` を使ってください。`Windows (CR+LF)` や `Macintosh (CR)` は使ってはいけません。
- `actionIcon` と `webuiIcon` は、マネージャーアプリ内に表示される**モジュールアクションのショートカット**および**WebUI
  ショートカット**の既定アイコンとして使用される、任意指定の画像パスです。これらのパスは、モジュール
  ディレクトリを基準として指定する必要があります。例えば、`actionIcon=icon/icon.png` は
  `<MODDIR>/icon/icon.png` を指します。

<!-- tip title -->

動的説明

`description`
フィールドは、モジュール設定システムを使用して実行時に動的にオーバーライドできます。詳細は[モジュール説明のオーバーライド](/kernelsu/module-config#overriding-module-description)を参照してください。

<!-- /tip -->

### シェルスクリプト

`post-fs-data.sh` と `service.sh`
の違いについては、[ブートスクリプト](#boot-scripts)のセクションを読んでください。ほとんどのモジュール開発者にとって、ブートスクリプトを実行するだけなら
`service.sh` で十分なはずです。

モジュールのすべてのスクリプトでは、`MODDIR=${0%/*}`を使えばモジュールのベースディレクトリのパスを取得できます。スクリプト内でモジュールのパスをハードコードしないでください。

<!-- tip title -->

Magisk との違い

環境変数 `KSU` を使用すると、スクリプトが KernelSU と Magisk どちらで実行されているかを判断できます。KernelSU
で実行されている場合、この値は `true` に設定されます。

<!-- /tip -->

<!-- tip title -->

KernelSU との違い

環境変数 `BAKASU` を使うと、スクリプトが BakaSU 環境で実行されているかを判別できます。BakaSU で実行されている場合、この値は
`true` に設定されます。

<!-- /tip -->

### `system` ディレクトリ

このディレクトリの内容は、システムの起動後に OverlayFS を使用してシステムの /system パーティションの上にオーバーレイされます：

1. システム内の対応するディレクトリにあるファイルと同名のファイルは、このディレクトリにあるファイルで上書きされます。
2. システム内の対応するディレクトリにあるフォルダと同じ名前のフォルダは、このディレクトリにあるフォルダと統合されます。

元のシステムディレクトリにあるファイルやフォルダを削除したい場合は、`mknod filename c 0 0`
を使ってモジュールディレクトリにそのファイル/フォルダと同じ名前のファイルを作成する必要があります。こうすることで、OverlayFS
システムはこのファイルを削除したかのように自動的に「ホワイトアウト」します（/system パーティションは実際には変更されません）。

また、`customize.sh` 内で `REMOVE` という変数に削除操作を実行するディレクトリのリストを宣言すると、KernelSU
は自動的にそのモジュールの対応するディレクトリで `mknod <TARGET> c 0 0` を実行します。例えば

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

上記の場合は、`mknod $MODPATH/system/app/YouTuBe c 0 0`と`mknod $MODPATH/system/app/Bloatware c 0 0`を実行し、`/system/app/YouTube`と`/system/app/Bloatware`はモジュール有効化後に削除されます。

システム内のディレクトリを置き換えたい場合は、モジュールディレクトリに同じパスのディレクトリを作成し、このディレクトリに
`setfattr -n trusted.overlay.opaque -v y <TARGET>`
という属性を設定する必要があります。こうすることで、OverlayFS システムは（/system
パーティションを変更することなく）システム内の対応するディレクトリを自動的に置き換えることができます。

`customize.sh` ファイル内に `REPLACE` という変数を宣言し、その中に置換するディレクトリのリストを入れておけば、KernelSU
は自動的にモジュールディレクトリに対応した処理を行います。例えば：

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

REPLACE=" /system/app/YouTube /system/app/Bloatware "

<!-- tip title -->

このリストは、自動的に `$MODPATH/system/app/YouTube` と `$MODPATH/system/app/Bloatware`
というディレクトリを作成し、
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/YouTube` と
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware`
を実行します。モジュールが有効になると、`/system/app/YouTube` と `/system/app/Bloatware`
は空のディレクトリに置き換えられます。

Magisk との違い

<!-- /tip -->

KernelSU では、インストールされたメタモジュールがファイルのマウント方法を決めます。Magisk は組み込みの Magic
Mount（バインドマウント）を使います。どちらも実際のパーティションを変更せずに、`/system` 内の見えるファイルを変更します。

### system.prop

このファイルは `build.prop` と同じ形式をとっています。各行は `[key]=[value]` で構成されます。

### sepolicy.rule

もしあなたのモジュールが追加の SEPolicy
パッチを必要とする場合は、それらのルールをこのファイルに追加してください。このファイルの各行は、ポリシーステートメントとして扱われます。

### initrc の挿入 {#initrc-injection}

KernelSUは、カスタムの Android Init RC ディレクティブをシステムの `init.rc`
に挿入するメカニズムを提供します。これにより、モジュールはシステムパーティションを変更することなく、カスタムAndroidサービスの登録、プロパティトリガーの設定、またはその他のInit言語アクションの実行を行うことができます。

起動中に、KernelSUカーネルモジュールは `read()` および `fstat()` システムコールをインターセプトします。Android
initプロセスが `/system/etc/init/hw/init.rc`
を読み取るときに、KernelSUはカスタムRCコンテンツをファイルの末尾に透過的に追加します。initプロセスは、元の init.rc
コンテンツと同じように、これらの挿入されたディレクティブを解析します。

ユーザースペース側では、ksudが有効になっているモジュールからのすべての `.rc` ファイルを連結して1つの `modules.rc`
ファイルを作成し、`/metadata`
パーティションに保存します。このファイルは、モジュールの状態（インストール、有効化、無効化、アンインストールなど）が変更されるたびに自動的に再生成されます。

#### モジュール initrc ファイル

モジュールディレクトリに `initrc/` サブディレクトリを作成し、そこに `.rc` ファイルを配置します。

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- ファイルの拡張子は `.rc` である必要があります。
- モジュールが有効になっている限り、`initrc/` ディレクトリ内のすべての `.rc` ファイルが含まれます（実行権限は必要ありません）。
- ファイルはディレクトリ内で**ファイル名のアルファベット順**に処理され、モジュールは**モジュールIDのアルファベット順**に処理されます。

<!-- /tip -->

#### 一般的な initrc ファイル

モジュールレベルのRCファイルに加えて、グローバルディレクトリに `.rc` ファイルを配置することもできます。

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

一般的な initrc ファイルには実行権限が必要です

モジュールの `initrc/` ディレクトリとは異なり、`/data/adb/initrc.d/`
内のファイルを含めるには**実行権限が必要**です。実行不可能な `.rc` ファイルは静かにスキップされます。

<!-- /warning -->

一般的な `initrc.d/` ファイルは、モジュールのRCファイルよりも前に処理されます。

#### 例

カスタムAndroidサービスを登録する `.rc` ファイルの例を次に示します。

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

このファイルが `/data/adb/modules/mymodule/initrc/myservice.rc` に配置されている場合、起動時に
`myservice` という名前のサービスを登録し、`sys.boot_completed=1` に達したときにサービスを開始します。

#### 手動更新

次のコマンドを使用して、`modules.rc` の再生成を手動でトリガーできます（変更は次回の起動時に有効になります）。

```sh
ksud initrc refresh
```

<!-- tip -->

- initrc の挿入は、起動プロセスの非常に早い段階（init が init.rc を読み取るとき）で、post-fs-data
  およびモジュールスクリプトが実行される**前**に行われます。
- 挿入されたRCコンテンツは、元の init.rc の一部として init によって扱われ、すべての Android Init
  言語構文（サービス定義、トリガー、プロパティ設定など）をサポートします。
- initrc の挿入は、システムコールフックがインストールされないため、**late-load モード**では**使用できません**。
- ksudでイメージにパッチを当てる際に `--no-custom-rc` パラメータを渡すことで、モジュールRCの挿入を無効にすることができます。

<!-- /tip -->

### preinit {#preinit}

モジュールは、**SELinux ポリシーが読み込まれる前、かつ init.rc が解析される前**
にいくつかのアクションを実行できます。たとえば、カーネルモジュールの読み込み、静的プログラムの実行、procfs/sysfs
への書き込みなどです。これらのアクションは、`preinit/` ディレクトリ（`preinit/preinit.conf` で記述）に配置します:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud は、有効なすべてのモジュールの `preinit/` ディレクトリ全体を `/metadata`
パーティションにコピーします。次の起動時には、KernelSU カーネルモジュールに組み込まれたランナーが、ファーストステージの init が
`/system/bin/init selinux_setup` に処理を引き渡すタイミングでアクションを実行します。この時点で
`/metadata`、`/system`、`/vendor` はマウント済みで、`/proc`、`/sys`、`/dev`
も利用可能ですが、ポリシー、プロパティサービス、ueventd はまだありません。モジュールはモジュール ID のアルファベット順に処理されます。

#### preinit.conf

1 行につき 1 つのアクションを記述します。`#`
で始まる行と空行は無視されます。引数は空白で区切ります。引数内の空白を保持するには二重引用符を使用し、引用符やバックスラッシュ自体を表すには `\"` /
`\\` を使用します。変数は **展開されません**。相対パスはモジュールの preinit ディレクトリを基準に解決されます。各行は最大 4
KB、ファイル全体は最大 64 KB です。

| アクション    | 構文                                | 意味                                                                                                                                                                      |
| -------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | カーネルモジュールを読み込みます。未定義のシンボルはカーネルの kallsyms から検索され、`init_module` の前にバインドされるため、モジュールはエクスポートされていないシンボルを使用できます。このようなバインドが不要なモジュールは `finit_module` で読み込まれます。パラメーターはスペースで結合されます |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | プログラムを実行し、終了を待ちます。終了ステータスが 0 以外の場合は失敗です。デフォルトでは 5000 ms 後に強制終了されます                                                                                                      |
| `write`  | `write <path> <content>`          | 既存のファイルに末尾改行なしで `content` を書き込みます。procfs/sysfs 向けです                                                                                                                     |

アクションの末尾に `?` を付けると、その失敗を無視します。それ以外のアクションが失敗すると、**この**
モジュールの残りの処理は停止されますが、次のモジュールは引き続き実行されます。

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

`exec` で起動されたプログラムは、root として完全なケーパビリティを持ち、SELinux の制限なしで実行されます。作業ディレクトリはモジュールの
preinit ディレクトリ、標準入力は `/dev/null`、標準出力と標準エラーは `ksu_preinit[<MODID>]:`
というプレフィックスを付けて 1 行ずつカーネルログへ転送されます。環境変数には
`KSU=true`、`KSU_PREINIT=1`、`MODID`、`PREINIT_DIR`、`PATH=/system/bin:/vendor/bin`
のみが含まれます。

<!-- warning title -->

制限事項

- シェルはありません。動作するのは **静的リンクされた** プログラムのみで、`/apex` はまだマウントされていません。
- `/dev` にはファーストステージの init が作成したノードのみが含まれ、ueventd は実行されていません。
- ファームウェアローダーにはユーザー空間へのフォールバックがないため、ファームウェアは `/vendor/firmware`
  などのパスから直接読み込める必要があります。
- プロパティは読み取りも設定もできません。
- 読み込まれるのはファーストステージのベンダーモジュールのみです。vendor_dlkm（セカンドステージで読み込まれる）のシンボルに依存する `.ko`
  は読み込みに失敗します。
- 実行し続けるプロセスは許されません。preinit の終了時に残っているプロセスはすべて強制終了されます。preinit ステージ全体は 30
  秒に制限されています。
- 変更は **次回の起動** から有効になります。ホットインストールでは preinit は実行されません。
- ディレクトリと `preinit.conf`（および使用する `.ko` やプログラムファイル）は root
  が所有し、グループやその他のユーザーから書き込み可能でない必要があります。ksud はコピー時にこの処理を行います。
- ksud は各ファイルのパーミッションビット（グループおよびその他の書き込み権限を除く）を保持します。インストーラーはモジュールファイルを `0644`
  に設定するため、`exec` で実行するプログラムには、`set_perm $MODPATH/preinit/bin/xxx 0 0 0755` を
  `customize.sh` に記述する必要があります。

<!-- /warning -->

#### /metadata の空き容量

`/metadata` は小さく（多くの場合 10 MB 程度）、暗号化キーや OTA の状態も保存しています。そのため ksud は常に少なくとも 8 MB
の空きを確保し、preinit には最大 4 MB を使用します。モジュールはモジュール ID
のアルファベット順にコピーされ、収まらないモジュールは完全にスキップされ、インストーラーが警告を表示します。結果は次のコマンドで確認できます:

```sh
ksud module preinit status
```

#### ブートループ保護

ランナーはアクションを実行する前に起動カウンターをインクリメントし、起動が完了すると ksud がこれをクリアします。連続して 3
回起動が完了しなかった場合、preinit はスキップされ、モジュールの preinit 内容が変更されるか、次のコマンドを実行するまで無効のままになります:

```sh
ksud module preinit reset
```

preinit はチャージャーモードでは実行されず、セーフモードではすべてのモジュールが無効になるため、次回起動用の preinit
内容も削除されます。手動でブートループから復旧するには、リカバリで `/metadata/vold/ksu/preinit`（または
`/metadata/watchdog/ksu/preinit`、`/metadata/ksu/preinit`
のうち存在するもの）を削除するか、ストックイメージを `fastboot boot` してからそこで削除します。

<!-- tip -->

- preinit は **レイトロードモード** や、2 段階の init を使用しないデバイス（Android 10 以前に system-as-root
  でリリースされたデバイス）では **利用できません**。
- 実行中のカーネルが preinit を実行しない場合（レイトロードモード、`preinit=0`、または preinit
  なしでビルドされたカーネル）、ksud は `/metadata` に何もコピーせず、`ksud module preinit status`
  はモジュールを `unsupported` と報告します。
- preinit は KernelSU カーネルモジュールの `preinit=0` パラメーターで完全に無効にできます。このパラメーターは
  `ksud boot-patch` / `boot-patch-v2` が `--no-preinit` を指定すると設定されます。
- `/metadata` に書き込めるユーザーは誰でもこの早い段階でコードを実行できます。信頼できるモジュールのみをインストールしてください。

<!-- /tip -->

## モジュールのインストーラー

KernelSU モジュールインストーラーは、KernelSU Manager アプリでインストールできる、ZIP ファイルにパッケージされた KernelSU
モジュールです。最もシンプルな KernelSU モジュールインストーラーは、KernelSU モジュールを ZIP ファイルとしてパックしただけのものです。

```txt
module.zip
│
├── customize.sh                       <--- (任意、詳細は後述)
│                                           このスクリプトは update-binary から読み込まれます
├── ...
├── ...  /* 残りのモジュールのファイル */
│
```

<!-- warning -->

警告

<!-- /warning -->

### カスタマイズ

モジュールのインストールプロセスをカスタマイズする必要がある場合、`customize.sh`
という名前のスクリプトを作成してください。このスクリプトは、すべてのファイルが抽出され、デフォルトのパーミッションと secontext
が適用された後、モジュールインストーラースクリプトによって読み込み (実行ではなく) されます。これは、モジュールがデバイスの ABI
に基づいて追加設定を必要とする場合や、モジュールファイルの一部に特別なパーミッション/コンテキストを設定する必要がある場合に、非常に便利です。

インストールプロセスを完全に制御しカスタマイズしたい場合は、`customize.sh` で `SKIPUNZIP=1`
と宣言すればデフォルトのインストールステップをすべてスキップできます。そうすることで、`customize.sh`
が責任をもってすべてをインストールするようになります。

`customize.sh`スクリプトは、KernelSU の Busybox `ash`
シェルで、「スタンドアロンモード」を有効にして実行します。以下の変数と関数が利用可能です：

#### 変数

- `KSU` (bool): スクリプトが KernelSU 環境で実行されていることを示すための変数で、この変数の値は常に true
  になります。KernelSU と Magisk を区別するために使用できます。
- `BAKASU` (bool): スクリプトが BakaSU 環境で実行されていることを示す変数です。この変数の値は常に true になります。
- `KSU_VER` (string): 現在インストールされている KernelSU のバージョン文字列 (例: `v0.4.0`)
- `KSU_VER_CODE` (int): ユーザー空間に現在インストールされているKernelSUのバージョンコード (例: `10672`)
- `KSU_KERNEL_VER_CODE` (int): 現在インストールされている KernelSU
  のカーネル空間でのバージョンコード（例：`10672`）
- `BOOTMODE` (bool): KernelSU では常に `true`
- `MODPATH` (path): モジュールファイルがインストールされるパス
- `TMPDIR` (path): ファイルを一時的に保存しておく場所
- `ZIPFILE` (path): あなたのモジュールのインストールZIP
- `ARCH` (string): デバイスの CPU アーキテクチャ。値は `arm`、`arm64`、`x86`、`x64`、`riscv64`
  のいずれか
- `IS64BIT` (bool): `ARCH` が `arm64`、`x64`、または `riscv64` のときは `true`
- `API` (int): 端末の API レベル・Android のバージョン（例：Android 6.0 なら`23`）
- `KSU_UAPI_VER` (int): KernelSU ユーザー空間 (ksud) の UAPI
  バージョン（例：`2`）。カーネルドライバーに破壊的変更がある場合にこのバージョンが更新されます。モジュールはこの値で互換性を確認できます。
- `KSU_RUNTIME_MODE` (string): KernelSU の現在の実行モード。値は `built-in`（GKI
  モード、カーネルに組み込み）、`lkm`（起動時にカーネルモジュールとして読み込み）、または
  `late-load`（起動後にカーネルモジュールとして読み込み）のいずれかです。
- `KSU_LATE_LOAD` (int?): KernelSU が起動後に遅延読み込みされた場合、この変数の値は `1`
  になります。それ以外の場合、この変数は設定されません。
- `KSU_HAS_HOT_INSTALL` (bool): インストーラーが[ホットインストール](#hot-install)に対応している場合に
  `true` になります。

<!-- warning -->

警告

<!-- /warning -->

#### 機能

```txt
ui_print <msg>
    コンソールに <msg> を表示します
    カスタムリカバリーのコンソールでは表示されないため、「echo」の使用は避けてください

abort <msg>
    エラーメッセージ<msg>をコンソールに出力し、インストールを終了させます
    終了時のクリーンアップがスキップされてしまうため、「exit」の使用は避けてください

set_perm <target> <owner> <group> <permission> [context]
    [context] が設定されていない場合、デフォルトは "u:object_r:system_file:s0" です。
    この機能は、次のコマンドの略記です：
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    [context] が設定されていない場合、デフォルトは "u:object_r:system_file:s0" です。
    <directory> 内のすべてのファイルに対しては以下が実行されます:
       set_perm file owner group filepermission context
    <directory> 内のすべてのディレクトリ（自身を含む）に対しては以下が実行されます:
       set_perm dir owner group dirpermission context
```

### ホットインストール {#hot-install}

デフォルトでは、新しくインストールまたは更新されたモジュールは `/data/adb/modules_update`
にステージングされ、再起動後にのみ有効になります。モジュールが起動時にしか行えない処理に依存していない場合は、`customize.sh` から
KernelSU に即時適用を依頼できます:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

リクエストはインストール時に評価されるため、たとえば新しいバージョンが `system`
ファイルを変更しない場合にのみホットインストールを要求するなど、再起動が必要かどうかはモジュール自身が判断できます。

インストーラー（`customize.sh` およびメタモジュールの `metainstall.sh` を含む）が正常に完了すると、KernelSU
は次の処理を行います:

1. `/data/adb/modules/<id>`
   を新しいバージョンに置き換えます。古いディレクトリは別の場所に移動され、次の起動時にのみ削除されるため、古いバージョンを使用しているプロセスやマウントはそれまで動作を続けます。
2. モジュールの `sepolicy.rule`
   を読み込みます。ルールは追加のみ行われるため、新しいバージョンで削除されたルールも次回の再起動まで有効なままです。
3. `MODULE_HOT_RUN_SCRIPT`（モジュールディレクトリからの相対パス）を起動スクリプトと同じ方法で実行します。グローバルマウント名前空間内で、スクリプトのディレクトリを作業ディレクトリとして実行します。出力はインストーラーに表示され、標準入力は
   `/dev/null`、`SIGPIPE` は無視されるため、インストーラーが終了してもバックグラウンドプロセスは強制終了されません。インストーラーは最大
   30 秒間これを待ちます。長時間実行するサービスはバックグラウンドで起動してください。スクリプトが存在しない場合はスキップされます。
4. `update` フラグを残さないため、マネージャーは再起動を求めません。

`sepolicy.rule`
の読み込みに失敗した場合や、スクリプトが失敗またはタイムアウトした場合でも、モジュールはホットインストールされたままになります。インストーラーの出力を確認してください。

通常のインストールと同様、以前のバージョンが無効になっていた場合でも、このインストールによりモジュールは有効になります。

すぐに反映されるもの: モジュールファイル自体、WebUI、`action.sh`、`module.prop` の情報。

次回の起動時のみ適用されるもの: `system`
やその他のパーティションディレクトリ（メタモジュールがマウント）配下のファイル、`system.prop`、`initrc`、`preinit`、および
`post-fs-data.sh`、`post-mount.sh`、`service.sh`、`boot-completed.sh`
の各ステージ。これらはホットインストール中には **実行されません**
が、通常どおり毎回の起動で実行され続けます。今すぐ効果が必要な場合は、`MODULE_HOT_RUN_SCRIPT` 内でサービスを起動したり
`resetprop` を呼び出したりしてください。

古いバージョンは自動的に停止されず、更新時に `uninstall.sh`
も実行されません。モジュールがデーモンを実行する場合は、`MODULE_HOT_RUN_SCRIPT`
で新しいインスタンスを起動する前に古いインスタンスを停止してください。

次の場合は、KernelSU はモジュールを次回の再起動時に適用するようフォールバックし、理由を表示します:

- インストールしようとしているモジュールがメタモジュールである。
- デバイスがセーフモードになっている。
- `MODULE_HOT_RUN_SCRIPT` がモジュール内のファイルへの相対パスでない（モジュール外を指すシンボリックリンクは拒否されます）。
- モジュールディレクトリを置き換えられない。

## ブートスクリプト

KernelSU では、スクリプトは実行モードによって post-fs-data モードと late_start サービスモードの2種類に分けられます：

- post-fs-data モード
  - 同期処理です。実行が終わるか、10秒が経過するまでブートプロセスが一時停止されます。
  - スクリプトはモジュールがマウントされる前に実行されます。モジュール開発者はモジュールがマウントされる前に、動的にモジュールを調整できます。
  - このステージは Zygote が始まる前に起こるので、Android のほぼすべての処理の前に割り込めます
  - **警告:** `setprop` を使うとブートプロセスのデッドロックを引き起こします!
    `resetprop -n <prop_name> <prop_value>` を使ってください。
  - **本当に必要な場合だけこのモードでコマンド実行してください**
- late_start サービスモード
  - 非同期処理です。スクリプトは、起動プロセスの残りの部分と並行して実行されます。
  - **ほとんどのスクリプトにはこちらがおすすめです**

KernelSU では、起動スクリプトは保存場所によって一般スクリプトとモジュールスクリプトの2種類に分けられます：

- 一般スクリプト
  - `/data/adb/post-fs-data.d` か `/data/adb/service.d` に配置されます
  - スクリプトが実行可能な状態に設定されている場合にのみ実行されます (`chmod +x script.sh`)
  - `post-fs-data.d` のスクリプトは post-fs-data モードで実行され、`service.d` のスクリプトは
    late_start サービスモードで実行されます
  - モジュールはインストール時に一般スクリプトを追加するべきではありません
- モジュールスクリプト
  - モジュール独自のフォルダに配置されます
  - モジュールが有効な場合のみ実行されます
  - `post-fs-data.sh` は post-fs-data モードで実行され、`service.sh` は late_start
    サービスモードで実行されます

すべてのブートスクリプトは、KernelSU の Busybox `ash` シェルで「スタンドアロンモード」を有効にした状態で実行されます。

### 起動スクリプトの処理の説明

以下は Android の起動プロセスのうち関連する部分（一部省略）で、KernelSU
の動作（先頭にアスタリスクを付けたもの）も含まれており、これらのモジュールスクリプトの目的をよりよく理解するのに役立ちます:

```txt
0. ブートローダー（画面には何も表示されない）
パッチ済み boot.img を読み込む
カーネルを読み込む:
    - GKI モード: KernelSU を統合した GKI カーネル
    - LKM モード: ストックカーネル
...

1. カーネルが init を実行（画面に OEM ロゴが表示される）:
    - GKI モード: ストックの init
    - LKM モード: ksuinit を exec、kernelsu.ko を insmod、ストックの init を exec
/dev、/dev/pts、/proc、/sys などをマウント
  *preinit: SELinux ポリシーを読み込む前に、カーネルがモジュールの preinit.conf を実行
property-init -&gt; デフォルトプロパティを読み込む
init.rc を読み込む
  *initrc インジェクション: カーネルフックが KernelSU のコア RC とモジュールの modules.rc を init.rc に追加
...
early-init -&gt; init -&gt; late_init
early-fs
   vold を起動
fs
  /vendor、/system、/persist などをマウント
post-fs-data
  *セーフモードの確認
  *post-fs-data.d/ 内の一般スクリプトを実行
  *sepolicy.rule を読み込む
  *メタモジュールの post-fs-data.sh を実行（存在する場合）
  *モジュールスクリプト post-fs-data.sh を実行
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *system.prop を（事前）読み込み（resetprop -n と同じ）
  *メタモジュールの metamount.sh を実行（すべてのモジュールをマウント）
  *post-mount.d/ 内の一般スクリプトを実行
  *メタモジュールの post-mount.sh を実行（存在する場合）
  *モジュールスクリプト post-mount.sh を実行
zygote-start
load_all_props_action
  *resetprop を実行（-n オプション付き resetprop の実際のプロパティ設定）
... -&gt; boot
  class_start core
    logd、console、vold などのサービスを起動
  class_start main
    adb、netd（iptables）、zygote などのサービスを起動

2. カーネルからユーザー空間への init（画面に ROM のアニメーションが表示され、サービス bootanim により開始）
*service.d/ 内の一般スクリプトを実行
*メタモジュールの service.sh を実行（存在する場合）
*モジュールスクリプト service.sh を実行
*-p オプションなしの resetprop 用にプロパティを設定
  **(Zygisk) zygote をフック（zygiskd を起動）
  **(Zygisk) zygisksu/module.prop をマウント
システムアプリを起動（自動起動）
...
起動完了（ACTION_BOOT_COMPLETED イベントをブロードキャスト）
*boot-completed.d/ 内の一般スクリプトを実行
*メタモジュールの boot-completed.sh を実行（存在する場合）
*モジュールスクリプト boot-completed.sh を実行

3. ユーザーが操作可能（ロック画面）
/data/data を復号するパスワードを入力
*-p オプション付き resetprop の実際のプロパティ設定
ユーザーアプリを起動（自動起動）
```

Android Init Language
に興味がある場合は、その[ドキュメント](https://android.googlesource.com/platform/system/core/+/master/init/README.md)を読むことをおすすめします。

## Late-load モード {#soft-reboot}

上記の標準起動フローに加えて、KernelSU は LKM（ローダブルカーネルモジュール）シナリオ向けの **late-load モード**
をサポートしています。このモードでは、KernelSU カーネルモジュールは init プロセス中ではなく、**システムが完全に起動した後**
にロードされます。

```txt
ksud soft-reboot:
  1. sys.boot_completed を 0 にリセット
  2. emulated-soft-reboot ステージを実行（ブロッキング、最大 5 秒）
  3. Android のユーザー空間サービスを停止 (stop) し、終了を待機
  4. post-fs-data ステージを実行（モジュールの更新／削除、sepolicy.rule、
     post-fs-data.sh、system.prop、metamount.sh、post-mount.sh）
  5. Android のユーザー空間サービスを開始 (start)
  6. service ステージを実行（ノンブロッキング）
  7. sys.boot_completed を待機し、boot-completed ステージを実行（ノンブロッキング）
```

init は再起動されないため、ソフトリブート中に `preinit` と `initrc`
のインジェクションが再実行されることはありません（これらへの変更は次回の完全な再起動で有効になります）。また、以前に読み込まれた `sepolicy.rule`
のステートメントはカーネル内で有効なままで、新しいルールが追加されます。

### late-load はいつ発生するか？

`ksud late-load` コマンドを実行することでトリガーされます。このコマンドは：

システムが既に完全に稼働しているため、起動時の特定のメカニズムは利用不可または不要です。

## レイトロードモード {#late-load-mode}

上記の標準的な起動フローに加えて、KernelSU は LKM（Loadable Kernel Module）向けの **レイトロードモード**
に対応しています。このモードでは、KernelSU カーネルモジュールは init プロセス中ではなく、**システムが完全に起動した後** に読み込まれます。

### レイトロードはいつ行われるか?

レイトロードは `ksud late-load` コマンドを実行することで開始されます。このコマンドは次の処理を行います:

1. 現在の KMI バージョンを検出し、埋め込みアセットから対応する `kernelsu.ko` を読み込みます。
2. 通常は起動中に行われるモジュールの初期化（SELinux ルール、許可リスト、機能など）を実行します。

システムはすでに完全に動作しているため、一部の起動時メカニズムは利用できないか不要です。

### 標準の起動との違い

| 動作                                              | 標準の起動  |       レイトロードモード       |
| ----------------------------------------------- | :----: | :-------------------: |
| カーネルモジュールを init (PID 1) が読み込む                   |   はい   |    いいえ（起動後に読み込まれる）    |
| initrc インジェクション（モジュールの `.rc` ファイルを init.rc に追加） |   はい   |         利用不可          |
| preinit（モジュールの `preinit/preinit.conf`）          |   はい   |         利用不可          |
| ksud 用の kprobe フック（execve/read/fstat/input）     |   はい   |         スキップ          |
| セーフモード検出（ボリュームキー）                               |   はい   |         常に無効          |
| 起動ログのキャプチャ（logcat/dmesg）                        |   はい   |         スキップ          |
| Magisk との共存チェック                                 |   はい   |         スキップ          |
| `post-fs-data` イベントをカーネルに通知                     |   はい   |         スキップ          |
| `boot-completed` イベントをカーネルに通知                   |   はい   |      init 中に直接設定      |
| `post-fs-data.sh` / `post-fs-data.d/` スクリプト     |   はい   | `late-load` ステージに置き換え |
| `system.prop` の読み込み                             |   はい   |          はい           |
| OverlayFS マウント（メタモジュール）                         |   はい   |          はい           |
| `post-mount.sh` / `post-mount.d/` スクリプト         |   はい   |          はい           |
| `service.sh` / `service.d/` スクリプト               |   はい   |          はい           |
| `boot-completed.sh` / `boot-completed.d/` スクリプト |   はい   |          はい           |
| `KSU_LATE_LOAD` 環境変数                            | 設定されない |        `1` に設定        |
| カーネル情報フラグ `0x4`                                 | 設定されない |         設定される         |

### スクリプトの実行順序

レイトロードモードでのスクリプトの実行順序は次のとおりです:

```txt
ksud late-load:
  1. kernelsu.ko を読み込む（まだ読み込まれていない場合）
  2. バイナリを展開し、モジュールの更新を処理し、SELinux ルールを読み込み、機能を初期化
  3. late-load.d/ とモジュールの late-load スクリプトを実行（ブロッキング）
  4. system.prop を読み込む（resetprop -n）
  5. メタモジュールのマウントスクリプトを実行（OverlayFS）
  6. post-mount.d/ とモジュールの post-mount.sh を実行（ブロッキング）
  7. service.d/ とモジュールの service.sh を実行（ノンブロッキング）
  8. boot-completed.d/ とモジュールの boot-completed.sh を実行（ノンブロッキング）
```

### レイトロード専用スクリプト

モジュールは、**レイトロードモードでのみ** 実行される `late-load.sh` スクリプトを `post-fs-data.sh`
の代替として提供できます。このスクリプトは、標準フローの `post-fs-data.sh` と同様に、OverlayFS のマウント前に実行されます。

さらに、このステージで実行する一般的なスクリプトを `/data/adb/late-load.d/` に配置できます。

### スクリプトでレイトロードモードを検出する

モジュールは `KSU_LATE_LOAD` 環境変数を確認することで、レイトロードモードを検出できます:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

これにより、モジュールは動作を適切に調整できます。たとえば、起動の早い段階でのみ必要な処理をスキップしたりできます。
