---
sidebar: { "label": "BakaSU カーネルのビルド", "order": 10, "group": "はじめに", "collapsed": true }
description: BakaSU をカーネルに統合する方法を説明します。
---

# BakaSU の統合方法 {#introduction}

<!-- info -->

このドキュメントは [KernelSU 公式ドキュメント](https://kernelsu.org)を基に改編したものです。

<!-- /info -->

BakaSU は GKI カーネルと非 GKI カーネルの両方に統合できます。現在は <mark>**バージョン 3.4**</mark>
までのカーネルに対応しており、理論上はさらに古いバージョンにも対応する可能性があります。

非 GKI カーネルは **断片化** しているため、汎用的なビルド方法は存在せず、非 GKI 用の boot.img
を提供することもできません。ただし、BakaSU を統合したカーネルはご自身でビルドできます。

まずはカーネルソースコードから起動可能なカーネルをビルドできる必要があります。カーネルがオープンソースでない場合、そのデバイスで BakaSU
を動作させるのは困難です。

起動可能なカーネルをビルドできる場合は、このガイドに従って BakaSU をカーネルに追加できます。

## 最初のカーネルをビルドする {#build-first-kernel}

<!-- warning -->

このセクションは GKI デバイスにのみ該当します。

<!-- /warning -->

### カーネルソースコードを同期する {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

`<kernel_manifest.xml>` ファイルは、ビルドを一意に識別して再現可能にするマニフェストです。このファイルは [GKI
リリースビルド](https://source.android.com/docs/core/architecture/kernel/gki-release-builds)からダウンロードしてください。

### ビルドを開始する {#start-building}

まず
[カーネルのビルド](https://source.android.com/docs/setup/build/building-kernels)を確認してください。

たとえば、`aarch64` カーネルイメージをビルドするには次のようにします:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>`LTO=thin` フラグを追加するのを忘れないでください。追加しない場合、コンピューターのメモリが 24 GB
未満だとビルドに失敗することがあります。</mark>

<!-- tip -->

Android 13 以降、カーネルは `bazel` でビルドされます:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## BakaSU を統合したカーネルをビルドする {#build-kernel-with-bakasu}

まず、BakaSU をカーネルソースツリーに追加します:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

BakaSU をカーネルに統合するには、次のフックモードから **1 つ** を選びます:

<!-- danger -->

3 つのフックモードは排他的です。2 つ以上を有効にしないでください。

<!-- /danger -->

### フックモード {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

これは BakaSU のデフォルトのフックモードです。上流の KernelSU は [2026 年 3 月 22
日](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)にこの変更を導入し、[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0)以降はデフォルトでこれを使用しています。GKI
の tracepoint を使ってシステムコールをリダイレクトするため、カーネルソースに手動でフックを挿入する必要はありません。

このモードは、`arm64-v8a` または `x86_64` 上の **Linux 5.10 以降を実行する GKI 2.0 カーネル**
でのみ互換性が保証されています。カーネルバージョンだけでは十分ではありません。非 GKI、GKI 1.0、または 32 ビット ARM
カーネルでは、後述する手動フックを使用してください。

デバイスの `defconfig` で次のオプションを有効にします:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### 手動フック {#manual-hook}

デバイスの `defconfig` で次のオプションを有効にします:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

次に、[BakaSU のフック](manual-integrate.md)をカーネルに追加して再ビルドします。

#### SUSFS {#susfs}

<!-- warning -->

SUSFS は非 GKI カーネルでは **サポートされなくなりました**。非 GKI カーネルで SUSFS
を使用したい場合は、`gki-android12-5.10` ブランチからパッチを手動でバックポートしてください。

<!-- /warning -->

<!-- danger -->

BakaSU のカーネルコードにおける SUSFS 部分は **SUSFS リポジトリから更新されます**。ビルドエラーや起動の問題が発生した場合は、まず
SUSFS リポジトリの更新ログを確認してください。

BakaSU の SUSFS カーネルコードが更新されていないと確信できる場合は、この問題を BakaSU に報告してください。

<!-- /danger -->

デバイスの `defconfig` で次のオプションを有効にします:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

次に、[SUSFS
リポジトリ](https://gitlab.com/simonpunk/susfs4ksu)でカーネルバージョンに合ったブランチを選び、手順に従って
**カーネル側のパッチ** を適用します。変更後、カーネルを再ビルドしてください。
