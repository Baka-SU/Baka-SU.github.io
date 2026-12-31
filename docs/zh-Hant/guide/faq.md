---
description: "Troubleshoot MODULE_DEVICE_TABLE build errors and BakaSU modules that stop working because of incompatible kernel and manager versions."
sidebar: { "label": "FAQ", "order": 30, "group": "開始使用" }
---

# FAQ

## 呼叫 `MODULE_DEVICE_TABLE` 巨集時發生編譯錯誤 {#MODULE-DEVICE-TABLE}

此錯誤的發生原因是**核心原始碼中的** `input handler` 已損壞，導致在呼叫巨集時，參數類型驗證與語法解析無法正常執行。

請依照[該文件](manual-integrate.md#input-hooks)將對應的呼叫加入核心原始碼

## 模組無法運作 {#MODULE-NOT-WORKING}

<!-- info title -->

注意事項

本部分僅針對需要變更 sepolicy 的模組回答。例如 LSPosed/ZygiskNext 模組就會有這個問題。

<!-- /info -->

自 BakaSU 提交 [`436d333`](https://github.com/BakaSU/BakaSU/commit/436d333) 起，由於
sepolicy 部分跟隨上游 KernelSU 進行重構，**若核心或管理員低於版本 34634，或來自此提交之前的版本**，模組可能無法運作。

請<mark>將核心與管理員**兩者**都升級至版本 34634 或更新版本</mark>，以解決此問題。
