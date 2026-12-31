---
sidebar: { group: KernelSU, order: 5 }
description: KernelSU と Magisk モジュールの共通点と相違点を、共通のモジュール形式、起動スクリプト、KernelSU 固有の動作に焦点を当てて説明します。
---

# Magisk との違い {#title}

KernelSU と Magisk のモジュールは共通の形式を共有していますが、インストール、マウント、起動の扱いが 2
つのシステムで異なります。両方で動作するモジュールを作成する場合は、以下の違いを考慮してください。

## 共通点 {#similarities}

- **モジュール形式**: どちらもほぼ同一のレイアウトを持つ ZIP ファイルとしてモジュールをパッケージ化します。
- **インストールディレクトリ**: どちらも `/data/adb/modules` にモジュールをインストールします。
- **システムレスな変更**: どちらもパーティション自体を変更せずに、モジュールが `/system` 以下に見えるファイルを変更できるようにします。
- `post-fs-data.sh` は両方のシステムで同じ段階で実行され、同じように動作します。
- `service.sh` も同じ段階で実行され、両方のシステムで同じように動作します。
- どちらも同じ `system.prop` 形式を使用します。
- どちらも同じ `sepolicy.rule` 形式を使用します。
- **BusyBox**: どちらも BusyBox のスタンドアロンモードでスクリプトを実行します。

## 相違点 {#differences}

モジュールを実行しているのがどちらのシステムかを確認するには、`KSU` 環境変数を調べます。KernelSU はモジュールスクリプト内でこれを `true`
に設定します（`customize.sh`、`post-fs-data.sh`、`service.sh` など）。

1. KernelSU はリカバリモードでのモジュールのインストールに対応していません。
2. KernelSU は Zygisk
   を内蔵していませんが、[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) を使えば Zygisk
   モジュールを実行できます。
3. **モジュールのマウント**: Magisk はマウントを内部で処理します。KernelSU
   はそれを[メタモジュール](/kernelsu/metamodule)に委ねます。モジュールファイルをマウントするには、`meta-overlayfs`
   などのメタモジュールをインストールしてください。
4. KernelSU は `/data/adb/ksu/bin/busybox` に BusyBox を提供し、Magisk は
   `/data/adb/magisk/busybox` を使用します。**KernelSU の BusyBox
   パスは実装上の詳細であり、変更される可能性があります。**
5. KernelSU は Android の起動完了後に `boot-completed.sh` を実行します。
6. KernelSU はモジュールのマウント完了後に `post-mount.sh` を実行します。
7. KernelSU は[ソフトリブート](/kernelsu/module#soft-reboot)中にユーザー空間のサービスを停止する前に
   `emulated-soft-reboot.sh` を実行します。
8. KernelSU は [initrc
   インジェクション](/kernelsu/module#initrc-injection)に対応しています。モジュールはシステムパーティションを変更せずに、Android
   サービスを登録したり、プロパティトリガーを定義したり、その他の Android init アクションを実行したりできます。
9. KernelSU は [preinit ステージ](/kernelsu/module#preinit)を追加します。これは **Android が
   SELinux ポリシーを読み込む前、かつ `init` が `init.rc` を解析する前**
   に実行されます。この段階では、モジュールはカーネルモジュールを読み込んだり、静的リンクされたプログラムを実行したり、`procfs` や `sysfs`
   に書き込んだりできます。
