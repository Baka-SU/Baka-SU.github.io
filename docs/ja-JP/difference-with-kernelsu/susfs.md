---
sidebar: { group: "KernelSU との違い", order: 11 }
description: BakaSU が SUSFS をどのように統合しているか、またマネージャーの SUSFS 設定を使用するためにカーネルに必要な対応を説明します。
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) は KernelSU 向けのオプションの Linux
カーネルパッチ群です。ファイルパス、マウント情報、ファイルメタデータなど、Android アプリから見えるファイルシステムの一部を変更します。

## BakaSU が追加するもの {#integration}

BakaSU は SUSFS をドライバー、マネージャー、ユーザー空間デーモンに統合しています。対応カーネルでは、**BakaSU Manager**
の専用ページから SUSFS を管理できます。デーモン（`ksud`）が設定をカーネルに適用します。

利用できる機能はカーネルが決めます。同じバージョンの BakaSU Manager を実行している 2
台のデバイスでも、カーネルのビルド方法が異なれば、サポートされるオプションが異なる場合があります。

## カーネルの要件 {#requirements}

**BakaSU Manager をインストールまたは更新するだけでは、カーネルに SUSFS は追加されません。**
ビルド済みカーネルを使用する場合は、リリースノートで SUSFS への対応が明記されているかを確認してください。BakaSU に対応したビルドでも、SUSFS
が含まれているとは限りません。

カーネルメンテナー向けに、BakaSU は Tracepoint Syscall Redirect や手動フックの代替として **SUSFS Inline
Hook**（`CONFIG_KSU_SUSFS`）を提供しています。これら 3 つのモードは排他的です。SUSFS
モードでは、対応するカーネル側のパッチも必要です。カーネルの互換性とビルド手順については、[ビルドガイドの SUSFS
セクション](/guide/build/#susfs)を参照してください。

<!-- warning title -->

非 GKI カーネル

上流の SUSFS は非 GKI カーネルをサポートしなくなりました。BakaSU が古いカーネルに対応していることは、それらのカーネルで SUSFS
が利用できることを意味するものではありません。

<!-- /warning -->
