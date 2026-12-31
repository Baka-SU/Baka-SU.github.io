---
sidebar: { group: "Difference with KernelSU", order: 11 }
description: 了解 BakaSU 如何整合 SUSFS，以及在使用管理員的 SUSFS 設定前，您的核心需要哪些支援。
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) 是一組適用於 KernelSU 的選用 Linux
核心修補程式。它會改變 Android 應用程式看待檔案系統部分內容的方式，包括檔案路徑、掛載資訊與檔案中繼資料。

## BakaSU 新增的內容 {#integration}

BakaSU 將 SUSFS 整合到驅動程式、管理員與使用者空間守護程式中。在支援的核心上，您可以從 **BakaSU Manager** 中的專屬頁面管理
SUSFS。守護程式（`ksud`）會將您的設定套用到核心。

核心決定可用的功能。即使兩台裝置執行相同版本的 BakaSU Manager，若核心建置方式不同，支援的選項也可能不同。

## 核心需求 {#requirements}

**僅安裝或更新 BakaSU Manager 不會為您的核心加入 SUSFS。** 如果您使用預先編譯的核心，請查看其版本資訊是否有明確支援 SUSFS。支援
BakaSU 的編譯版本不一定包含 SUSFS。

對於核心維護者，BakaSU 提供 **SUSFS Inline Hook**（`CONFIG_KSU_SUSFS`），作為 Tracepoint
Syscall Redirect 與手動 hook 的替代方案。這三種模式彼此互斥。SUSFS
模式也需要對應的核心端修補程式。核心相容性與編譯指示請參閱[編譯指南的 SUSFS 章節](/guide/build/#susfs)。

<!-- warning title -->

Non-GKI 核心

上游 SUSFS 已不再支援 Non-GKI 核心。BakaSU 對舊版核心的支援，並不表示這些核心可以使用 SUSFS。

<!-- /warning -->
