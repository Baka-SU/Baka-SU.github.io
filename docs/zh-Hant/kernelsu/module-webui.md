---
sidebar: { parent: /kernelsu/module }
description: 使用 webroot 目錄與管理員提供的 JavaScript API，以 HTML、CSS 與 JavaScript 為 KernelSU 模組建立網頁介面。
---

# 模組 WebUI

除了執行開機指令碼與修改系統檔案之外，KernelSU 模組還可以顯示使用者介面，並直接與使用者互動。

模組可以使用任何網頁技術定義 HTML + CSS + JavaScript 頁面。KernelSU 的管理員會透過 WebView
顯示這些頁面，並提供與系統互動的 API，例如執行 shell 命令。

## `webroot` 目錄

網頁資源檔案應放在模組根目錄的 `webroot` 子目錄中，且其中 **必須** 有一個名為 `index.html`
的檔案，作為模組頁面的進入點。包含網頁介面的最簡模組結構如下：

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

安裝模組時，KernelSU 會自動為此目錄設定權限與 SELinux 環境脈絡。如果您不清楚自己在做什麼，請勿自行設定此目錄的權限！

<!-- /warning -->

若您的頁面包含 CSS 與 JavaScript，也需要將其放在此目錄中。

## JavaScript API

如果只是單純的顯示頁面，它的運作方式就和一般網頁一樣。然而最重要的是，KernelSU 提供了一系列系統 API，讓模組可以實作專屬功能。

KernelSU 提供了一套 JavaScript 函式庫，已發佈於
[npm](https://www.npmjs.com/package/kernelsu)，可在網頁的 JavaScript 程式碼中使用。

例如，您可以執行 shell 命令來取得特定設定或修改屬性：

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

您也可以將頁面設為全螢幕或顯示 toast 訊息。

[API 文件](https://www.npmjs.com/package/kernelsu)

如果您發現現有的 API 無法滿足需求或使用不便，歡迎[在此](https://github.com/tiann/KernelSU/issues)提出建議！

## 一些提示

1. 您可以照常使用 `localStorage`
   儲存一些資料，但請記住，若解除安裝管理員應用程式，這些資料將會遺失。若需要永久儲存，您必須手動將資料儲存到特定目錄。
2. 對於簡單的頁面，我們建議使用 [parceljs](https://parceljs.org/)
   進行封裝。它不需要任何初始設定，且非常容易使用。不過，如果您是前端專家或有自己的偏好，歡迎自由選用您喜歡的工具！
