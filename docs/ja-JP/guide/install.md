---
description: "デバイスに適した BakaSU Manager APK の選び方、LKM と AnyKernel3 のインストール方法の比較、boot.img を手動でパッチする手順を説明します。"
sidebar: { "label": "インストール", "order": 0, "group": "はじめに", "collapsed": false }
---

# BakaSU のインストール {#install}

<!-- tip -->

基本的なファームウェアの書き込みスキルと、文鎮化からの復旧知識があることを前提としているため、このセクションではあまり詳しく説明しません。

<!-- /tip -->

## マネージャーの入手 {#Get-manager}

最新のリリース版マネージャー:
[![最新リリース](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

また、現在開発中のマネージャーは
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
または
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main)
から入手できます。

（nightly.link では GitHub アカウントにログインせずにファイルをダウンロードできます。）

<!-- /tip -->

<!-- warning -->

**main** ブランチを除き、その他のブランチはすべてテスト用ブランチです。要請がない限り、これらのブランチを使用した際のフィードバックはお控えください。

<!-- /warning -->

### マネージャーファイル {#manager-files}

現在、BakaSU のリリース成果物のファイル名には次のような注記があります:

- `arm64`（`wear` なし）が **ほとんどのデバイス** に推奨されます。
- `-wear` はウェアラブルデバイス (Wear OS) 向けのマネージャーです。ウェアラブルでないデバイスには `-wear`
  版を使用しないでください。
- `universal` は、サポートされるすべてのアーキテクチャに対応したユニバーサル APK
  です。ただし、ファイルサイズはアーキテクチャ別のビルドより大幅に大きいため、デバイスのアーキテクチャに合った APK
  をダウンロードすることをおすすめします。

## インストール {#Installation}

BakaSU は次の 2 つのインストール方法を提供しています:

### LKM インストール {#LKM}

<!-- tip -->

この部分は[こちらのページ](./install/gki.md#lkm)に移動しました。

<!-- /tip -->

### GKI2／GKI1／非 GKI カーネル (AnyKernel3) インストール {#builtin}

BakaSU Manager には `AnyKernel3` によるインストール方法が組み込まれていますが、マネージャーが root アクセス権を
**持っていない** 場合はこのオプションは表示されません。有効にするには、次の手順を実行する必要がある場合があります

1. LKM インストール後に AnyKernel3 を書き込んで root 権限を付与します。

2. `magiskboot` を使って boot.img を手動でパッチする。

#### boot.img を手動でパッチする {#manual-patch-boot}

<!-- info title -->

注

この部分は [KernelSU 公式ドキュメント](https://kernelsu.org)から抜粋したものです

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

`magiskboot` の公式ビルドは Android デバイス上でのみ実行できます。PC で実行したい場合は、2 つ目の選択肢を試してください。

##### 準備

1. デバイスのストック `boot.img`
   を入手します。デバイスの製造元から入手できます。[payload-dumper-go](https://github.com/ssut/payload-dumper-go)
   が必要になる場合があります。
2. AnyKernel3 パッケージを展開し、KernelSU のカーネルファイルである `Image` を取得します。

##### Android デバイスで magiskboot を使用する {#using-magiskboot-on-Android-devices}

1. [GitHub Releases](https://github.com/topjohnwu/Magisk/releases) から最新の Magisk
   をダウンロードします。
2. `Magisk-*(version).apk` を `Magisk-*.zip` にリネームして展開します。
3. ADB を使って `Magisk-*/lib/arm64-v8a/libmagiskboot.so` をデバイスにプッシュします:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. ストックの boot.img と AnyKernel3 内の Image をデバイスにプッシュします。
5. ADB シェルに入り、`cd /data/local/tmp/` ディレクトリに移動してから `chmod +x magiskboot` を実行します
6. ADB シェルに入り、`cd /data/local/tmp/` ディレクトリに移動して `./magiskboot unpack boot.img`
   を実行すると `boot.img` が展開され、ストックカーネルである `kernel` ファイルが得られます。
7. `kernel` を `Image` に置き換えるには、`mv -f Image kernel` コマンドを実行します。
8. `./magiskboot repack boot.img` を実行して boot イメージを再パックすると `new-boot.img`
   ファイルが得られるので、このファイルを fastboot でデバイスに書き込みます。

##### Windows／macOS／Linux の PC で magiskboot を使用する {#using-magiskboot-on-PC}

1. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)
   から、お使いの OS に対応する `magiskboot` バイナリをダウンロードします。
2. PC 上にストックの `boot.img` と `Image` を用意します。
3. `chmod +x magiskboot` を実行します。
4. 対応するディレクトリに移動し、`./magiskboot unpack boot.img` を実行して `boot.img`
   を展開すると、ストックカーネルである `kernel` ファイルが得られます。
5. `kernel` を `Image` に置き換えるには、`mv -f Image kernel` コマンドを実行します。
6. `./magiskboot repack boot.img` を実行して boot イメージを再パックすると `new-boot.img`
   ファイルが得られるので、このファイルを fastboot でデバイスに書き込みます。

<!-- info -->

公式の `magiskboot` は `Linux` 環境で問題なく実行できます。Linux ユーザーであれば公式ビルドを使用できます。

<!-- /info -->
