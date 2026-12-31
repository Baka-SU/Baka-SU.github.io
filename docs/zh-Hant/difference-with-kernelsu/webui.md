---
sidebar: { group: "與 KernelSU 的差異", order: 9 }
description: 運用 BakaSU 的智慧手錶偵測、顯示設定與旋轉輸入 API，讓 KernelSU 模組 WebUI 適應 Wear OS。
---

# WebUI

BakaSU 以四個適用於 Wear OS 的 JavaScript 輔助函式擴充了 [KernelSU 的模組
WebUI](/kernelsu/module-webui/)。您可以在手機與智慧手錶上使用相同的 `webroot/index.html`。請依據
**WebUI 顯示的位置** 來選擇版面配置，而非模組安裝的位置。

## 偵測本機智慧手錶 {#detect-watch}

`isRunningInWearOS()` 僅在 WebUI 直接執行於 Wear OS 智慧手錶時傳回
`true`。在手機上（包括手機遠端顯示手錶模組的情況）則傳回 `false`。若管理員沒有此 API，也會傳回 `false`。

本頁的輔助函式來自 [BakaSU 的 JavaScript
函式庫](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js)。[上游的 `kernelsu`
函式庫](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
並未匯出這些函式。若您使用上游函式庫，可以直接檢查管理員的 JavaScript bridge：

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## 適應顯示器 {#environment}

在非本機智慧手錶的 WebUI 環境中，或 API 無法使用時，`getWearOSEnvironmentInfo()` 會傳回
`null`。否則會傳回包含下列欄位的物件：

| 欄位          | 意義                                         |
| ----------- | ------------------------------------------ |
| `version`   | 環境資料格式的版本，目前為 `1`。                         |
| `scale`     | 目前的頁面縮放比例。`1` 代表原始大小。                      |
| `round`     | 圓形螢幕為 `true`。請讓重要控制項遠離角落。                  |
| `hourCycle` | 智慧手錶的時間格式：`h12` 代表 12 小時制，`h23` 代表 24 小時制。 |

頁面開啟時讀取初始值。數值變更時，管理員會派發 `wear-environment-change` 事件到 `window`，並將更新後的物件放在
`event.detail` 中。

下列範例直接使用 bridge。與輔助函式不同，`wearWebUi.getWearOSEnvironmentInfo()` 傳回的是 JSON
字串。請解析一次；事件中已包含物件。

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

## 控制頁面縮放 {#scaling}

BakaSU 在智慧手錶上預設啟用頁面縮放。若您的版面配置在原始大小下已能配合手錶，請呼叫
`setScaleForWebViewEnable(false)`。這會將縮放設為 `1` 並隱藏頁面大小控制項，而不變更文字縮放。**使用輔助函式時**，傳入
`true` 或省略參數即可恢復縮放。

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## 重設旋轉輸入 {#rotary}

關閉可捲動面板後，請呼叫 `resetRotaryTarget()`，讓下一次錶冠或錶圈的捲動指向視窗中心。這只會重設輸入目標，不會重設頁面的捲動位置。

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

在手機上、遠端夥伴檢視中，或管理員缺少對應 API 時，這兩個控制輔助函式都不會執行任何動作。
