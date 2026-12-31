---
sidebar: { parent: /kernelsu/module }
description: webroot ディレクトリとマネージャーが公開する JavaScript API を使って、HTML、CSS、JavaScript で KernelSU モジュールの Web インターフェースを構築します。
---

# モジュール WebUI

KernelSU モジュールは、起動スクリプトの実行やシステムファイルの変更に加えて、ユーザーインターフェースを表示し、ユーザーと直接やり取りできます。

モジュールは任意の Web 技術で HTML + CSS + JavaScript ページを定義できます。KernelSU のマネージャーは WebView
を通じてこれらのページを表示し、シェルコマンドの実行などシステムとやり取りするための API を公開します。

## `webroot` ディレクトリ

Web リソースファイルはモジュールのルートディレクトリにある `webroot`
サブディレクトリに配置する必要があり、そこにモジュールページのエントリーポイントとなる `index.html` という名前のファイルが **必須**
です。Web インターフェースを含む最も単純なモジュール構造は次のとおりです:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

モジュールをインストールすると、KernelSU はこのディレクトリの権限と SELinux
コンテキストを自動的に設定します。何をしているか分からない場合は、このディレクトリの権限を自分で設定しないでください!

<!-- /warning -->

ページに CSS や JavaScript が含まれる場合は、それらもこのディレクトリに配置する必要があります。

## JavaScript API

単に表示するだけのページであれば、通常の Web ページと同じように機能します。ただし、最も重要なのは KernelSU が一連のシステム API
を提供しており、モジュール固有の機能を実装できることです。

KernelSU は JavaScript ライブラリを提供しており、[npm](https://www.npmjs.com/package/kernelsu)
で公開されているので、Web ページの JavaScript コード内で使用できます。

たとえば、シェルコマンドを実行して特定の設定を取得したり、プロパティを変更したりできます:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

ページを全画面表示したり、トーストを表示したりすることもできます。

[API ドキュメント](https://www.npmjs.com/package/kernelsu)

既存の API
がニーズを満たさない場合や使いにくい場合は、[こちら](https://github.com/tiann/KernelSU/issues)から提案をお寄せください!

## いくつかのヒント

1. `localStorage`
   は通常どおりデータの保存に使用できますが、マネージャーアプリをアンインストールするとデータが失われることに注意してください。永続的な保存が必要な場合は、特定のディレクトリに手動でデータを保存する必要があります。
2. シンプルなページには、[parceljs](https://parceljs.org/)
   を使ったパッケージングをおすすめします。初期設定が不要で、非常に簡単に使えます。ただし、フロントエンドの専門家であったり、独自の好みがあったりする場合は、お好みのツールを自由に使ってください!
