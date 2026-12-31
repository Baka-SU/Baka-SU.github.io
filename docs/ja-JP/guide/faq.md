---
description: "MODULE_DEVICE_TABLE のビルドエラーや、カーネルとマネージャーのバージョン不一致によって動作しなくなる BakaSU モジュールのトラブルシューティングを行います。"
sidebar: { "label": "FAQ", "order": 30, "group": "はじめに" }
---

# FAQ

## `MODULE_DEVICE_TABLE` マクロの呼び出し時のコンパイルエラー {#MODULE-DEVICE-TABLE}

このエラーは、**カーネルソースコード内** の `input handler`
が壊れているために発生し、マクロの呼び出し時にパラメーター型の検証や構文解析を正常に実行できなくなります。

[このドキュメント](manual-integrate.md#input-hooks)に従って、対応する呼び出しをカーネルソースコードに追加してください

## モジュールが動作しない {#MODULE-NOT-WORKING}

<!-- info title -->

注意

これは sepolicy の変更を必要とするモジュールの場合にのみ該当する回答です。LSPosed や ZygiskNext
などのモジュールでこの問題が発生します。

<!-- /info -->

BakaSU のコミット [`436d333`](https://github.com/BakaSU/BakaSU/commit/436d333) 以降、上流の
KernelSU に合わせて sepolicy 部分がリファクタリングされたため、**カーネルまたはマネージャーのいずれかがバージョン 34634
未満、もしくはこのコミットより前のバージョンである場合**、モジュールが動作しない可能性があります。

この問題を解決するには、<mark>**カーネルとマネージャーの両方**をバージョン 34634 以降にアップグレード</mark>してください。
