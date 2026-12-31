---
description: "OPPO デバイスでの LKM インストールとカスタムカーネルビルドを比較し、OPPO の F2FS 変更によって汎用 GKI イメージが使えない理由を説明します。"
sidebar:
  { "label": "OPPO デバイス", "order": 20, "group": "はじめに", "parent": "/guide/install" }
---

# OPPO デバイス

このページでは、OPPO デバイスに BakaSU をインストールする手順を説明します。

<!-- warning -->

書き込む前に、重要なデータをバックアップし、現在のシステムバージョンに対応するストックイメージを用意してください。

<!-- /warning -->

## LKM インストール

LKM インストールは標準の GKI デバイスと同一です。[汎用 GKI デバイス向けの LKM
インストール](/guide/install/gki/#lkm)を参照してください。

## GKI インストール

OPPO による `f2fs` への変更のため、汎用 GKI イメージは使用できません。OPPO
のオープンソースコードからカーネルを自分でコンパイルする必要があります。[GKI
デバイス向けカーネルビルドガイド](/guide/install/gki/#built-in)を参照してください。

以下のプロジェクトでも、`GitHub Actions` を使って `BakaSU` 入りのカーネルイメージをすばやくビルドできます。

<!-- devices: oppo_kernel_action_build.json -->
