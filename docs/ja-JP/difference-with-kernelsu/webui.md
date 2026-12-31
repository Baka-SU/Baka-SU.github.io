---
sidebar: { group: "KernelSU との違い", order: 9 }
description: BakaSU のウォッチ検出、ディスプレイ設定、回転入力 API を使って、KernelSU モジュールの WebUI を Wear OS に対応させます。
---

# WebUI

BakaSU は、Wear OS 向けの 4 つの JavaScript ヘルパーで [KernelSU のモジュール
WebUI](/kernelsu/module-webui/) を拡張します。同じ `webroot/index.html`
をスマートフォンとウォッチの両方で使用できます。レイアウトは、モジュールのインストール先ではなく **WebUI が表示される場所**
に基づいて選択してください。

## ローカルウォッチを検出する {#detect-watch}

`isRunningInWearOS()` は、WebUI が Wear OS ウォッチ上で直接実行されている場合にのみ `true`
を返します。スマートフォン上では、たとえスマートフォンがウォッチのモジュールをリモート表示していても `false` を返します。マネージャーがこの API
を備えていない場合も `false` を返します。

このページで紹介するヘルパーは [BakaSU の JavaScript
ライブラリ](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js) に含まれています。[上流の
`kernelsu` ライブラリ](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
はこれらをエクスポートしていません。上流ライブラリを使用する場合は、マネージャーの JavaScript ブリッジを直接確認できます:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## ディスプレイに合わせる {#environment}

`getWearOSEnvironmentInfo()` は、ローカルウォッチの WebUI 以外、または API が利用できない場合は `null`
を返します。それ以外の場合は、次のフィールドを持つオブジェクトを返します:

| フィールド       | 意味                                           |
| ----------- | -------------------------------------------- |
| `version`   | 環境データ形式のバージョン。現在は `1` です。                    |
| `scale`     | 現在のページの拡大率。`1` はネイティブサイズを意味します。              |
| `round`     | 丸い画面の場合は `true`。重要なコントロールは画面の角から離して配置してください。 |
| `hourCycle` | ウォッチの時刻形式。12 時間制なら `h12`、24 時間制なら `h23` です。  |

ページを開いたときに初期値を読み取ります。値が変更されると、マネージャーは `wear-environment-change` を `window`
上で発行し、更新後のオブジェクトを `event.detail` に格納します。

以下の例ではブリッジを直接使用しています。ヘルパーと異なり、`wearWebUi.getWearOSEnvironmentInfo()` は JSON
文字列を返します。1 回だけパースしてください。イベントにはすでにオブジェクトが含まれています。

```javascript
function updateLayout(info) {
  document.documentElement.classList.toggle('round', info.round);
}

const snapshot = window.wearWebUi?.getWearOSEnvironmentInfo?.();
if (snapshot) {
  updateLayout(JSON.parse(snapshot));
  window.addEventListener('wear-environment-change', event => {
    updateLayout(event.detail);
  });
}
```

```css
.round main {
  padding-inline: 15%;
}
```

## ページスケーリングを制御する {#scaling}

BakaSU
はウォッチでページスケーリングをデフォルトで有効にします。レイアウトがネイティブサイズでウォッチに収まる場合は、`setScaleForWebViewEnable(false)`
を呼び出します。これにより拡大率が `1` に設定され、テキストのズームを変更せずにページサイズコントロールが非表示になります。**ヘルパーを使用する場合**
は、`true` を渡すか引数を省略してスケーリングを復元します。

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## 回転入力をリセットする {#rotary}

スクロール可能なパネルを閉じた後は、`resetRotaryTarget()`
を呼び出して、次回のクラウンまたはベゼルのスクロールをビューポートの中央に向けます。これは入力ターゲットをリセットするものであり、ページのスクロール位置をリセットするものではありません。

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

制御ヘルパーはどちらも、スマートフォン上、リモートコンパニオンビュー、またはマネージャーに対応する API がない場合には何もしません。
