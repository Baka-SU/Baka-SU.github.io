---
sidebar: { group: KernelSU, order: 5 }
description: Similarities and differences between KernelSU and Magisk modules, covering the shared module format, boot scripts, and KernelSU-specific behavior.
---

# Magisk との違い {#title}

KernelSU モジュールと Magisk
モジュールには多くの共通点がありますが、実装の仕組みが全く異なるため、必然的にいくつかの相違点が存在します。Magisk と KernelSU
の両方でモジュールを動作させたい場合、これらの違いを理解する必要があります。

## 似ているところ {#similarities}

- モジュールファイルの形式：どちらもzip形式でモジュールを整理しており、モジュールの形式はほぼ同じです。
- モジュールのインストールディレクトリ：どちらも `/data/adb/modules` に配置されます。
- システムレス：どちらもモジュールによるシステムレスな方法で /system を変更できます。
- post-fs-data.sh: 実行時間と意味は全く同じです。
- service.sh: 実行時間と意味は全く同じです。
- system.prop：全く同じです。
- sepolicy.rule：全く同じです。
- BusyBox：スクリプトは BusyBox で実行され、どちらの場合も「スタンドアロンモード」が有効です。

## 違うところ {#differences}

違いを理解する前に、モジュールが KernelSU で動作しているか Magisk で動作しているかを区別する方法を知っておく必要があります。環境変数
`KSU` を使うとモジュールスクリプトを実行できるすべての場所 (`customize.sh`, `post-fs-data.sh`,
`service.sh`) で区別できます。KernelSU では、この環境変数に `true` が設定されます。

1. KernelSU モジュールは、リカバリーモードではインストールできません。
2. KernelSU モジュールには Zygisk
   のサポートが組み込まれていません（ただし[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext)を使うと
   Zygisk モジュールを使用できます）。
3. **モジュールマウントアーキテクチャ**：KernelSU は [metamodule システム](/kernelsu/metamodule)
   を使用し、マウントをプラグ可能な metamodule (`meta-overlayfs`など) に委任します。一方、Magisk
   はマウントをコアに組み込んでいます。KernelSU はモジュールマウントを有効にするために metamodule のインストールが必要です。
4. KernelSU モジュールにおけるファイルの置換や削除の方法は、Magisk とは全く異なります。KernelSU は `.replace`
   メソッドをサポートしていません。その代わり、`mknod filename c 0 0`
   で同名のファイルを作成し、対応するファイルを削除する必要があります。
5. BusyBox 用のディレクトリが違います。KernelSU の組み込み BusyBox は `/data/adb/ksu/bin/busybox`
   に、Magisk では `/data/adb/magisk/busybox` に配置されます。**これは KernelSU
   の内部動作であり、将来的に変更される可能性があることに注意してください!**
6. KernelSU は `.replace` ファイルをサポートしていません。しかし、KernelSU
   はファイルやフォルダを削除したり置き換えたりするための `REMOVE` と `REPLACE` 変数をサポートしています。
7. KernelSU は `boot-completed.sh` スクリプトを追加し、Android システムの起動完了後にタスクを実行できます。
8. KernelSU は `post-mount.sh` スクリプトを追加し、モジュールマウント完了後にタスクを実行できます。
9. KernelSU adds a [preinit stage](/kernelsu/module#preinit) that runs **before
   Android loads the SELinux policy and before `init` parses `init.rc`**. At
   this stage, modules can load kernel modules, run statically linked programs,
   or write to `procfs` and `sysfs`.
