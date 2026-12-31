---
description: "GKI デバイスに BakaSU をインストールする方法を説明します。BakaSU Manager またはオンラインパッチャーで適切な boot イメージをパッチし、対応するパーティションに書き込みます。"
sidebar:
  { "label": "汎用 GKI デバイス", "order": 0, "group": "はじめに", "parent": "/guide/install" }
---

# 汎用 GKI デバイス

このページでは、汎用 GKI デバイスに BakaSU をインストールする手順を説明します。

開始する前に、デバイスのカーネルバージョンと KMI を確認し、[一般的なインストールガイド](/guide/install)を読んでください。

## LKM インストール {#lkm}

BakaSU Manager をインストールしたら、`Not Installed` をタップしてインストール画面を開き、**LKM パッチ／インストール**
を選択します。

インストール済みのファームウェアに対応する `boot`、`init_boot`、または `vendor_boot`
イメージを選択します。マネージャーはシステムの KMI から LKM ファイルを選択してイメージをパッチし、`KernelSU_patched_*.img`
をダウンロードディレクトリに書き込みます。

<!-- info title -->

ヒント

`vendor_boot` のパッチが必要なデバイスは非常にまれであるため、通常は `init_boot` ファイルのみをパッチすれば十分です。

<!-- /info -->

パッチ済みイメージを対応するパーティションに書き込み、再起動してからマネージャーをもう一度開き、インストール状態を確認します。

<!-- info title -->

ヒント

`init_boot`、`boot`、または `vendor_boot` をパッチするオンラインツールも提供しています。

<!-- /info -->

<!-- patcher -->

<!-- warning -->

イメージと対象パーティションは一致している必要があります。書き込む前に、重要なデータをバックアップし、ストックイメージとリカバリツールを用意してください。

<!-- /warning -->

## GKI インストール {#built-in}

詳細は [Google
のドキュメント](https://source.android.com/docs/setup/build/building-kernels)と [BakaSU
ビルドガイド](/guide/build/#introduction)を参照してください。
