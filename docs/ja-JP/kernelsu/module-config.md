---
sidebar: { parent: /kernelsu/module }
description: KernelSU モジュール向けの組み込みキーバリュー設定です。永続値と一時値を ksud の module config コマンドで管理します。
---

# モジュール設定

KernelSU は、モジュールが永続的または一時的なキーバリュー設定を保存できる組み込みの設定システムを提供します。設定はバイナリ形式で
`/data/adb/ksu/module_configs/<module_id>/` に保存され、次のような特徴があります:

## 設定の種類

- **永続設定**（`persist.config`）: 再起動後も保持され、明示的に削除されるかモジュールがアンインストールされるまで存続します
- **一時設定**（`tmp.config`）: 起動のたびに post-fs-data 段階で自動的にクリアされます

設定を読み取る際、同じキーについては一時値が永続値より優先されます。

## モジュールスクリプトでの設定の使用

すべてのモジュールスクリプト（`post-fs-data.sh`、`service.sh`、`boot-completed.sh` など）は、環境変数
`KSU_MODULE` にモジュール ID が設定された状態で実行されます。`ksud module config`
コマンドを使ってモジュールの設定を管理できます:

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

## 検証の制限

設定システムは次の制限を適用します:

- **キーの最大長**: 256 バイト
- **値の最大長**: 1MB（1048576 バイト）
- **設定エントリーの最大数**: モジュールあたり 32 件
- **キー形式**: `^[a-zA-Z][a-zA-Z0-9._-]+$` に一致する必要があります（モジュール ID と同じ）
  - 文字 (a-zA-Z) で始まる必要があります
  - 文字、数字、ドット（`.`）、アンダースコア（`_`）、ハイフン（`-`）を含められます
  - 最小長: 2 文字
- **値形式**: 制限なし - 改行、制御文字など、任意の UTF-8 文字を含められます。
  - 長さプレフィックス付きのバイナリ形式で保存され、すべてのデータを安全に扱えます

## ライフサイクル

- **起動時**: すべての一時設定は post-fs-data 段階でクリアされます
- **モジュールのアンインストール時**: すべての設定（永続設定と一時設定の両方）が自動的に削除されます
- 設定はマジックナンバー `0x4b53554d`（"KSUM"）とバージョン検証を備えたバイナリ形式で保存されます

## ユースケース

設定システムは次のような用途に最適です:

- **ユーザー設定**: ユーザーが WebUI やアクションスクリプトで構成するモジュール設定を保存
- **機能フラグ**: 再インストールせずにモジュールの機能を有効化／無効化
- **実行時状態**: 再起動時にリセットすべき一時的な状態を記録（一時設定を使用）
- **インストール設定**: モジュールのインストール中に選択した内容を記憶
- **複雑なデータ**: JSON、複数行のテキスト、Base64 エンコードされたデータ、その他の構造化コンテンツを保存（最大 1MB）

<!-- tip title -->

ベストプラクティス

- 再起動後も保持すべきユーザー設定には永続設定を使用してください
- 実行時状態や、起動時にリセットすべき機能トグルには一時設定を使用してください
- スクリプト内で設定値を使用する前に検証してください
- 設定の問題をデバッグするには、`ksud module config list` コマンドを使用してください

<!-- /tip -->

## 高度な機能

モジュール設定システムは、高度なユースケース向けに特別な設定キーを提供します:

### モジュールの説明の上書き {#overriding-module-description}

`description` フィールドを動的に上書きするには、`module.prop` の代わりに `override.description`
設定キーを設定します:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

モジュール一覧が取得される際、`override.description` 設定が存在すれば、`module.prop`
の元の説明がそれに置き換えられます。これは次のような場合に便利です:
- モジュールの説明に動的なステータス情報を表示する
- ユーザーに実行時設定の詳細を表示する
- 再インストールせずにモジュールの状態に応じて説明を更新する

### 管理機能の宣言

モジュールは、`manage.<feature>` 設定パターンを使って、自身が管理する KernelSU の機能を宣言できます。サポートされる機能は
KernelSU 内部の `FeatureId` 列挙型に対応しています:

**サポートされる機能:**
- `su_compat` - SU 互換モード
- `kernel_umount` - カーネルによる自動アンマウント

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**動作の仕組み:**
- `manage.<feature>` キーが存在することは、そのモジュールがその機能を管理していることを示します
- 値は希望する状態を示します。`true`／`1` で有効、`false`／`0`（およびその他の値）で無効です
- 機能の管理を停止するには、設定キーを完全に削除します

管理機能はモジュール一覧 API で `managedFeatures`
フィールド（カンマ区切りの文字列）として公開されます。これにより、次のことが可能になります:
- どのモジュールがどの KernelSU 機能を管理しているかを KernelSU マネージャーが検出する
- 複数のモジュールが同じ機能を管理しようとした際の競合を防ぐ
- モジュールと KernelSU の中核機能とのより良い連携

<!-- warning title -->

サポートされる機能のみ

上記に挙げた定義済みの機能名（`su_compat`、`kernel_umount`）のみを使用してください。これらは実際の KernelSU
内部機能に対応しています。他の機能名を使用してもエラーにはなりませんが、機能的な意味はありません。

<!-- /warning -->
