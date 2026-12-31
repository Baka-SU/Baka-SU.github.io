---
description: "Install BakaSU on a GKI device by patching the correct boot image with BakaSU Manager or the online patcher, then flashing it to the matching partition."
sidebar:
  { "label": "Generic GKI Devices", "order": 0, "group": "開始使用", "parent": "/guide/install" }
---

# 一般 GKI 裝置

本頁說明一般 GKI 裝置的 BakaSU 安裝流程。

開始之前，請先確認裝置的核心版本與 KMI，然後閱讀[一般安裝指南](/guide/install)。

## LKM 安裝 {#lkm}

安裝 BakaSU Manager 後，點選 `Not Installed` 開啟安裝畫面，然後選擇 **LKM 修補／安裝**。

選擇與目前韌體相符的 `boot`、`init_boot` 或 `vendor_boot` 映像檔。管理員會根據系統 KMI 選擇 LKM
檔案、修補映像檔，並將 `KernelSU_patched_*.img` 寫入下載目錄。

<!-- info title -->

提示

需要修補 `vendor_boot` 的裝置相當少見，因此通常只需要修補 `init_boot` 檔案。

<!-- /info -->

將修補後的映像檔刷入對應分割區，重新開機，然後再次開啟管理員以確認安裝狀態。

<!-- info title -->

提示

我們也提供用於修補 `init_boot`、`boot` 或 `vendor_boot` 的線上工具。

<!-- /info -->

<!-- patcher -->

<!-- warning -->

映像檔與目標分割區必須相符。刷入前請備份重要資料，並準備原廠映像檔與復原工具。

<!-- /warning -->

## GKI 安裝 {#built-in}

詳情請參閱 [Google 文件](https://source.android.com/docs/setup/build/building-kernels)與
[BakaSU 編譯指南](/guide/build/#introduction)。
