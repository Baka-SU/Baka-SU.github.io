---
sidebar: { parent: /kernelsu/module }
description: ワンショットスクリプトは、インストールではなく root シェルで 1 回だけ KernelSU マネージャーが実行する、モジュール形式の ZIP ファイルです。パッケージ構成、params.json、公開方法を説明します。
---

# ワンショットスクリプト

ワンショットスクリプトは、インストールする代わりに KernelSU マネージャーが **1 回だけ実行する** ZIP
ファイルです。モジュールと同じようにパッケージ化されますが、デバイスには何も残りません。マネージャーは ZIP
を専用ディレクトリに展開し、宣言されたパラメーターをユーザーに尋ね、`action.sh` のソースを表示して root
シェルで実行します。隠れた設定の解除やログのエクスポートなどに使用してください。起動時に実行する必要があるものや、システムパーティションを変更するものは[モジュール](/kernelsu/module)にしてください。

## パッケージ構成

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` は[モジュール](/kernelsu/module#module-prop)と同じフィールドを使用し、加えて `oneshot`
を指定します:

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` は `metamodule` と同様に読み取られます。前後の空白を無視した値が `1` または
`true`（大文字小文字を区別しない）であればワンショットスクリプトとして扱われます。それ以外の値の場合、または `oneshot`
行が存在しない場合は通常のモジュールとして扱われます。

`post-fs-data.sh`、`service.sh`、`system.prop`、`sepolicy.rule` や `system/`
ディレクトリなど、モジュール専用のファイルは含めないでください。これらはワンショット実行では一切使用されません。ワンショットスクリプトはメタモジュールにはできません。

## スクリプトの実行

ワンショットスクリプトを実行する方法は 2 つあります:

- **モジュールストアから**: [KernelSU Modules](https://modules.kernelsu.org) レジストリの
  `kind: script` を持つエントリーには「スクリプト」バッジが表示され、**インストール** の代わりに **実行**
  ボタンが表示されます。ダウンロードしたファイルはレジストリのサイズと SHA-256 で検証され、`module.prop` には登録された `id`
  が含まれている必要があります。
- **ローカル ZIP から**: ストレージから 1 つの ZIP を選択した場合（または他のアプリから ZIP を開いた場合）に、その
  `module.prop` に `oneshot=true` が含まれていれば、インストーラーの代わりに実行ページが開きます。このページには
  **モジュールとしてインストール** という選択肢もあります。

実行前に、マネージャーは `module.prop` が `oneshot` を宣言していること、`id` が有効であること、ZIP のルートに
`action.sh` が存在することを確認してから ZIP を展開します。絶対パス、`..`、シンボリックリンク、特殊ファイルは拒否され、展開後の内容は 64
MiB および 4096 エントリーに制限されます。

実行ページには、パラメーターフォーム、`action.sh`
のソース、およびこのデバイスでの前回の実行が表示されます。確認後、マネージャーはモジュールのアクションボタンと同様に、グローバルマウント名前空間内の新しい
root シェルでスクリプトを実行します:

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

出力はアクションの出力と同様に表示され、保存できます。展開されたディレクトリは実行後に削除されます。マネージャーが記憶するのは前回の実行（バージョンと終了コード）のみで、インストール状態や更新チェックはありません。

### 環境変数

| 変数                                               | 値                                                     |
| ------------------------------------------------ | ----------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                   |
| `KSU`                                            | `true`                                                |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | KernelSU のバージョン（モジュールの場合と同じ）                          |
| `KSU_LATE_LOAD`                                  | [レイトロードモード](/kernelsu/module#late-load-mode)の場合のみ `1` |
| `KSU_MODULE`                                     | スクリプト ID                                              |
| `KSU_ONESHOT`                                    | インストール済みモジュールのアクションボタンによる実行とワンショット実行を区別するための `1`      |
| `MODPATH`                                        | 展開先ディレクトリ。ここからデータファイルを読み取ります                          |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                             |
| `KSU_PARAM_<KEY>`                                | パラメーターごとに 1 つ。[`params.json`](#params-json) を参照       |

標準入力は `/dev/null` であるため、スクリプトは対話的に入力を受け取れません。代わりにパラメーターを宣言してください。

### 終了コード

| 終了コード | 意味                                |
| ----- | --------------------------------- |
| `0`   | 成功。                               |
| `2`   | このデバイスには該当しません。失敗ではなく通知として表示されます。 |
| その他   | 失敗。                               |

## `params.json` {#params-json}

`params.json` は任意です。ZIP のルートに配置し、UTF-8 の JSON で、最大 64 KiB
です。マネージャーはこのファイルからフォームを生成し、すべての値を `action.sh` に `KSU_PARAM_<KEY>` として渡します。

```json
{
  "schemaVersion": 1,
  "params": [
    {
      "key": "ENABLE_FASTBOOT",
      "type": "bool",
      "label": "Also enable fastboot",
      "description": "Optional longer help text",
      "default": true
    },
    { "key": "MODE", "type": "enum", "label": "Mode", "default": "a",
      "options": [ { "value": "a", "label": "A" }, { "value": "b" } ] },
    { "key": "NAME", "type": "string", "label": "Name", "default": "", "maxLength": 64,
      "required": false },
    { "key": "COUNT", "type": "int", "label": "Count", "default": 1, "min": 0, "max": 10 }
  ]
}
```

| フィールド           | ルール                                                                             |
| --------------- | ------------------------------------------------------------------------------- |
| `schemaVersion` | `1` である必要があります。                                                                 |
| `params`        | 最大 16 個のパラメーター。                                                                 |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$` に一致し、一意である必要があります。値は `KSU_PARAM_<key>` としてスクリプトに渡されます。 |
| `type`          | `bool`、`enum`、`string`、`int` のいずれか。                                             |
| `label`         | 必須。1–200 文字。ラベルは書かれたまま表示されます（単一言語）。                                             |
| `description`   | 任意。`label` と同じルールです。                                                            |

種類ごとの指定:

| 種類       | フィールド                                                                                                                                        | 渡される値            |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `bool`   | `default`: `true` / `false`（デフォルトは `false`）。                                                                                                 | `true` / `false` |
| `enum`   | `options`: 1–32 件の `{value, label?}` エントリー。`value` は `^[A-Za-z0-9._-]{1,64}$` に一致し、一意である必要があります。`default` はその値のいずれかである必要があります（デフォルトは最初の選択肢）。 | 選択肢の値            |
| `string` | `default`（デフォルトは `""`）、`maxLength` 1–1024（デフォルトは 256）、`required`（デフォルトは `false`。必須でない限り空の値も許可されます）。値には NUL や改行を含めることはできません。                  | 入力されたまま          |
| `int`    | 任意の `min` / `max`、および `default`（デフォルトは `min`、または `0`。`min` が指定されていない場合）。32 ビット符号付き整数です。                                                      | 10 進数            |

各パラメーターの `default` は、それ自体の制約を満たす必要があります。`params.json`
が無効な場合、マネージャーはスクリプトの実行を拒否します。

<!-- warning -->

`string` 値の形式チェックはありません。すべての値は単一引用符で囲んで渡されるため、`action.sh`
を起動するシェルによって展開されることはありませんが、`action.sh` 側で値を検証し、使用時に引用符で囲む必要があります。

<!-- /warning -->

## 例

```sh
#!/system/bin/sh
# action.sh
MODPATH=${MODPATH:-${0%/*}}

if [ "$(getprop ro.miui.ui.version.name)" = "" ]; then
  echo "Not a MIUI device"
  exit 2
fi

echo "Mode: ${KSU_PARAM_MODE:-a}"
if [ "$KSU_PARAM_ENABLE_FASTBOOT" = "true" ]; then
  sh "$MODPATH/fastboot.sh" || exit 1
fi
echo "Done"
```

## 旧バージョンのマネージャーとの互換性

ワンショットに対応していないマネージャーは、ZIP を通常のモジュールとしてインストールし、そのアクションボタンが `action.sh`
を実行します。その場合でも `action.sh` が動作するようにしてください。その環境では
`KSU_ONESHOT`、`MODPATH`、`KSU_PARAM_*`
は設定されず、作業ディレクトリはモジュールディレクトリになります。上記の例のようにデフォルト値へフォールバックしてください:

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## 公開

[KernelSU Modules](https://modules.kernelsu.org)
にワンショットスクリプトを公開するには、`kind: script` を `module.yaml`
に設定します。レジストリのルールについては[スクリプトエントリー](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script)を参照してください。
