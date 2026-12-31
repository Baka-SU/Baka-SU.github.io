---
sidebar: { parent: /guide/build, order: 10 }
description: システムコールテーブルの強化によって KernelSU のシステムコールフックが機能しなくなった x86_64 カーネルで KernelSU を動作させる方法と、サポートされる修正方法の選び方を説明します。
---

# x86_64 サポート

KernelSU は `x86_64` アーキテクチャに完全に対応しています。ただし、最近の上流カーネルのセキュリティ変更により、現代の `x86_64`
カーネルで KernelSU を統合するには、統合システムコールディスパッチャーが正しく機能するための追加の対処が必要です。

## なぜ機能しなくなったのか?

新しいカーネルバージョンでは、システムコールテーブルを強化するための[コミット](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)が導入されました。この変更により、システムコール経路内の間接分岐が一連の直接的な条件分岐に変換されました。

KernelSU の `syscall_hook`
機構は、システムコールテーブルのエントリーを書き換えて、傍受したシステムコールを統合ディスパッチャーへ転送することに依存しています。新しい強化策によってシステムコール経路が変更されたため、カーネルはシステムコールテーブルへの変更を無視します。この制限に適切に対処せずに
KernelSU がシステムコールテーブルを読み込んでフックしようとすると、呼び出しの転送に失敗し、カーネルパニックを防ぐために初期化を安全に中止します。

## 修正方法は?

`x86_64` でこのシステムコールフックの問題に対処するサポート対象の方法は 2 つあります:

1. カーネルビルドオプション `KSU_X86_PATCH_SYSCALL_DISPATCHER` を有効にする。
2. 従来のカーネルソースパッチ方式を使い続ける。

どちらか一方のみを使用してください。両方を同時に適用しないでください。

### 方法 1: `KSU_X86_PATCH_SYSCALL_DISPATCHER` を有効にする

KernelSU 3.3.0 では、`x86_64` 向けの公式な仕組みとしてビルドオプション
`KSU_X86_PATCH_SYSCALL_DISPATCHER` が導入されました。

このオプションを有効にすると、KernelSU
は実行時に強化されたシステムコールディスパッチャーを動的にパッチするため、従来のカーネルソースパッチ一式を必要とせずにシステムコールフックを機能させられます。KernelSU
3.3.0 以降でカーネルをビルドする場合は、この方法が推奨されます。

### 方法 2: 元のカーネルソースパッチを適用する

`KSU_X86_PATCH_SYSCALL_DISPATCHER` を有効にしたくない場合は、従来のカーネルパッチ方式を引き続き使用できます。

これらの新しいカーネルで KernelSU を動作させるには、この特定のシステムコール強化をバイパスできるようにするパッチを適用します。

<!-- danger title -->

セキュリティ警告

これら 2 つの解決策のいずれかを使用すると、投機的実行の脆弱性から保護するために設計された緩和策を意図的にバイパスまたは弱体化することになります。

これにより、システムコールに対する間接分岐攻撃の対象範囲が再び広がります。**本番サーバーや、厳格なサイドチャネルセキュリティが重要なシステムでは、いずれの解決策も使用しないでください。**
これらのアプローチは、この特定のハードウェア脆弱性の緩和よりも KernelSU による root アクセスを優先するテスト環境を対象としています。

<!-- /danger -->

以下からお使いのカーネルバージョンに合ったパッチを選択して適用してください。これらのパッチは `X86_FEATURE_INDIRECT_SAFE`
という機能を作成し、カーネルコマンドラインの `syscall_hardening=off` で有効にできます。
```
カーネル 6.6 向け:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

カーネル 6.12 向け:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

カーネル 6.18 向け:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## どちらの方法を選ぶべきか?

- KernelSU 3.3.0 以降を使用しており、KernelSU
  のビルド設定を変更できる場合は、`KSU_X86_PATCH_SYSCALL_DISPATCHER` を有効にしてください。
- 現在のカーネル側のパッチワークフローを維持したい場合は、上記の元のソースパッチを引き続き使用してください。

