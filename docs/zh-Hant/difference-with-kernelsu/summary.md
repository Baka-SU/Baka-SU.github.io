---
sidebar: { group: "與 KernelSU 的差異", order: 8 }
description: 比較 BakaSU 與 KernelSU，包括管理員支援、核心相容性、架構、SUSFS 與 Wear OS。
---

# 摘要

## 相似之處 {#common}

- BakaSU 基於 [KernelSU](https://github.com/tiann/KernelSU)，並追隨上游更新。
- BakaSU 致力於在各種核心版本上與 KernelSU 的行為保持一致，包括其複製 SELinux 政策資料庫的方式。
- BakaSU 維持核心與使用者空間之間的介面（UAPI）穩定，且與 KernelSU 完全相同。

## 差異 {#difference}

BakaSU 在 KernelSU 的基礎上新增了下列功能：

- **[多重管理員](/difference-with-kernelsu/manager-management/)**：預設情況下，您可以將 BakaSU
  Manager 與官方的 KernelSU Manager 或 KOWSU Manager 並存使用，無須解除安裝任何一個應用程式。
- **可設定的管理員簽章**：啟用多重管理員支援後，您可以在 BakaSU Manager 中額外儲存一個受信任的管理員簽章。此設定在重新開機後仍會保留。
- **支援較舊的核心**：BakaSU 支援從 3.4 到最新主線版本的 Linux 核心。在較舊的裝置上，您需要[自行整合 BakaSU
  並編譯核心](/guide/build/)。
- **多種架構**：BakaSU 支援 ARM32、ARM64、x86-64 與 64 位元 RISC-V。每種 hook
  模式各有其[核心與架構需求](/guide/build/#tracepoint-syscall-redirect)。
- **[內建 SUSFS 支援](/difference-with-kernelsu/susfs/)**：BakaSU Manager 為支援 SUSFS
  的核心提供專屬的設定頁面。`ksud` 會套用這些設定。
- **管理員介面與 Wear OS 支援**：BakaSU Manager 採用 Material 3 Expressive，並為 Wear OS
  提供獨立的介面。在相容的智慧手錶上，您也可以使用搭配 Tracepoint Syscall Redirect 的 LKM 模式。
- **模組 WebUI**：BakaSU 新增了 [Wear OS
  API](/difference-with-kernelsu/webui/)，可用於智慧手錶版面配置、頁面縮放與旋轉輸入。
