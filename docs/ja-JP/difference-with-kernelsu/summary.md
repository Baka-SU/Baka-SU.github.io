---
sidebar: { group: "KernelSU との違い", order: 8 }
description: BakaSU と KernelSU を比較します。マネージャーの対応状況、カーネルの互換性、アーキテクチャ、SUSFS、Wear OS などを取り上げます。
---

# 概要

## 共通点 {#common}

- BakaSU は [KernelSU](https://github.com/tiann/KernelSU)
  をベースにしており、上流の更新に追従しています。
- BakaSU は、SELinux ポリシーデータベースのコピー方法を含め、カーネルバージョン間で KernelSU
  と同じ動作を実現することを目指しています。
- BakaSU は、カーネルとユーザー空間のインターフェース (UAPI) を KernelSU と同一かつ安定した状態に保ちます。

## 相違点 {#difference}

BakaSU は KernelSU に以下の機能を追加します:

- **[複数のマネージャー](/difference-with-kernelsu/manager-management/)**: デフォルトでは、BakaSU
  Manager を公式の KernelSU Manager や KOWSU Manager
  と併用でき、どちらのアプリもアンインストールする必要はありません。
- **設定可能なマネージャー署名**: マルチマネージャー対応を有効にすると、BakaSU Manager
  に信頼済みのマネージャー署名を追加で保存できます。この設定は再起動後も保持されます。
- **古いカーネルへの対応**: BakaSU は Linux カーネル 3.4
  から最新のメインラインリリースまでに対応しています。古いデバイスでは、[BakaSU
  を統合してカーネルを自分でビルドする](/guide/build/)必要があります。
- **複数のアーキテクチャ**: BakaSU は ARM32、ARM64、x86-64、64 ビット RISC-V
  に対応しています。各フックモードにはそれぞれ独自の[カーネル要件とアーキテクチャ要件](/guide/build/#tracepoint-syscall-redirect)があります。
- **[SUSFS の組み込みサポート](/difference-with-kernelsu/susfs/)**: BakaSU Manager
  は、SUSFS 対応カーネル向けの専用設定ページを提供します。設定の適用は `ksud` が行います。
- **マネージャーインターフェースと Wear OS 対応**: BakaSU Manager は Material 3 Expressive
  を採用し、Wear OS 向けに別のインターフェースを備えています。対応するウォッチでは、Tracepoint Syscall Redirect を使った
  LKM モードも利用できます。
- **モジュール WebUI**: BakaSU は、ウォッチ向けレイアウト、ページスケーリング、回転入力のための [Wear OS
  API](/difference-with-kernelsu/webui/) を追加します。
