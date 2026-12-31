---
description: "比較 OPPO 裝置的 LKM 安裝與自訂核心編譯，並瞭解為何 OPPO 的 F2FS 變更使得通用 GKI 映像檔無法使用。"
sidebar:
  { "label": "OPPO 裝置", "order": 20, "group": "開始使用", "parent": "/guide/install" }
---

# OPPO 裝置

本頁說明 OPPO 裝置的 BakaSU 安裝流程。

<!-- warning -->

刷入前，請先備份重要資料，並準備與目前系統版本相符的原廠映像檔。

<!-- /warning -->

## LKM 安裝

LKM 安裝方式與標準 GKI 裝置相同。請參閱[一般 GKI 裝置的 LKM 安裝](/guide/install/gki/#lkm)。

## GKI 安裝

由於 OPPO 對 `f2fs` 的修改，通用 GKI 映像檔無法使用。您需要從 OPPO 的開源程式碼自行編譯核心。請參閱 [GKI
裝置核心編譯指南](/guide/install/gki/#built-in)。

下列專案也使用 `GitHub Actions` 快速建置包含 `BakaSU` 的核心映像檔。

<!-- devices: oppo_kernel_action_build.json -->
