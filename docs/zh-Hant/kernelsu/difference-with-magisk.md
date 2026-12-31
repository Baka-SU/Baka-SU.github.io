---
sidebar: { group: KernelSU, order: 5 }
description: KernelSU 與 Magisk 模組的相似之處與差異，涵蓋共用的模組格式、開機指令碼，以及 KernelSU 專有的行為。
---

# 與 Magisk 的差異 {#title}

KernelSU 與 Magisk 模組共用相同的格式，但兩個系統在安裝、掛載與啟動的處理方式上有所不同。若您希望模組能在兩者上運作，請考量下列差異。

## 相似之處 {#similarities}

- **模組格式**：兩者都將模組封裝為 ZIP 檔案，結構幾乎完全相同。
- **安裝目錄**：兩者都將模組安裝於 `/data/adb/modules`。
- **無系統修改**：兩者都允許模組變更 `/system` 底下可見的檔案，而不實際修改分割區本身。
- `post-fs-data.sh` 在兩個系統中於相同階段執行，行為也相同。
- `service.sh` 同樣在兩個系統中於相同階段執行，行為也相同。
- 兩者使用相同的 `system.prop` 格式。
- 兩者使用相同的 `sepolicy.rule` 格式。
- **BusyBox**：兩者都以 BusyBox 的獨立模式執行指令碼。

## 差異 {#differences}

若要判斷模組正在哪個系統上執行，請檢查 `KSU` 環境變數。KernelSU 會在模組指令碼中將其設為 `true`，包括
`customize.sh`、`post-fs-data.sh` 與 `service.sh`。

1. KernelSU 不支援在 recovery 模式下安裝模組。
2. KernelSU 並未內建 Zygisk，但您可以透過
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) 執行 Zygisk 模組。
3. **模組掛載**：Magisk 在內部處理掛載。KernelSU
   則將其委派給[中繼模組（metamodule）](/kernelsu/metamodule)。若要掛載模組檔案，請安裝例如
   `meta-overlayfs` 之類的中繼模組。
4. KernelSU 在 `/data/adb/ksu/bin/busybox` 提供 BusyBox，而 Magisk 使用
   `/data/adb/magisk/busybox`。**KernelSU 的 BusyBox 路徑屬於實作細節，可能會變更。**
5. KernelSU 會在 Android 完成開機後執行 `boot-completed.sh`。
6. KernelSU 會在完成模組掛載後執行 `post-mount.sh`。
7. 在[軟體重新開機](/kernelsu/module#soft-reboot)期間，KernelSU 會在停止使用者空間服務之前執行
   `emulated-soft-reboot.sh`。
8. KernelSU 支援 [initrc 注入](/kernelsu/module#initrc-injection)。模組可以註冊 Android
   服務、定義屬性觸發器，並執行其他 Android init 動作，而不需修改系統分割區。
9. KernelSU 新增了 [preinit 階段](/kernelsu/module#preinit)，該階段會在 **Android 載入
   SELinux 政策之前，以及 `init` 剖析 `init.rc` 之前** 執行。在此階段，模組可以載入核心模組、執行靜態連結的程式，或寫入
   `procfs` 與 `sysfs`。
