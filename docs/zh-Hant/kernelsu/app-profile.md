---
sidebar: { group: KernelSU, order: 5 }
description: 應用程式設定檔可限制 root 應用程式的 uid、gid、群組、能力與 SELinux 規則，並控制是否為非 root 應用程式卸載模組。
---

# App Profile

應用程式設定檔（App Profile）是 KernelSU 提供的機制，可用來自訂各種應用程式的設定。

對於被授予 root 權限的應用程式（亦即能夠使用 `su`），應用程式設定檔也可稱為 Root 設定檔。它允許自訂
`uid`、`gid`、`groups`、`capabilities` 與 `SELinux` 規則，進而限制 `su` 命令中 root
使用者的權限。例如，它可以僅授予防火牆應用程式網路權限而拒絕檔案存取權限，或為凍結應用程式授予 shell 權限而非完整的 root
存取權：**以最小權限原則約束權力。**

對於沒有 root
權限的一般應用程式，應用程式設定檔可以控制核心與模組系統對這些應用程式的行為。例如，它可以決定是否套用模組所做的修改。核心與模組系統可以依據此設定做出決策，例如執行類似「隱藏」的操作。

## Root Profile

### UID、GID 與群組

Linux 系統有兩個概念：使用者與群組。每位使用者都有使用者 ID（UID），而一位使用者可以屬於多個群組，每個群組各有自己的群組 ID（GID）。這些 ID
用於識別系統中的使用者，並決定他們可以存取哪些系統資源。

UID 為 0 的使用者稱為 root 使用者，GID 為 0 的群組則稱為 root 群組。root 使用者群組通常擁有最高的系統權限。

以 Android 系統而言，每個應用程式都如同獨立的使用者（共用 UID 的情況除外），擁有專屬的 UID。例如，`0` 代表 root 使用者，`1000`
代表 `system`，`2000` 代表 ADB shell，而 `10000` 到 `19999` 的 UID 則代表一般應用程式。

<!-- info -->

這裡提到的 UID 與 Android 系統中的多使用者或工作資料夾概念並不相同。工作資料夾實際上是透過劃分 UID 範圍來實作的。例如，10000-19999
代表主要使用者，而 110000-119999 代表工作資料夾。其中每個一般應用程式都有自己專屬的 UID。

<!-- /info -->

每個應用程式可以有多個群組，其中 GID 代表主要群組，通常與 UID 相同。其他群組則稱為附加群組。某些權限是透過群組控制的，例如網路存取權限或藍牙存取權限。

例如，若我們在 ADB shell 中執行 `id` 命令，輸出結果可能如下：

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

這裡的 UID 是 `2000`，GID（主要群組 ID）也是 `2000`。此外，它還屬於數個附加群組，例如 `inet`（表示能夠建立 `AF_INET`
與 `AF_INET6` 通訊端）以及 `sdcard_rw`（表示具有 SD 卡讀寫權限）。

KernelSU 的 Root 設定檔允許自訂執行 `su` 後 root 程序所使用的 UID、GID 與群組。例如，某個 root 應用程式的 Root
設定檔可以將其 UID 設為 `2000`，這表示在使用 `su` 時，該應用程式的實際權限僅為 ADB shell 層級。此外，也可以移除 `inet`
群組，使 `su` 命令無法存取網路。

<!-- tip title -->

注意

應用程式設定檔僅控制使用 `su` 後 root 程序的權限，並不控制應用程式本身的權限。如果應用程式本身已申請網路存取權限，即使不使用
`su`，它仍然可以存取網路。`inet` 群組從 `su` 移除後，只會阻止 `su` 存取網路。

<!-- /tip -->

Root 設定檔是在核心中強制執行的，不同於透過 `su` 切換使用者或群組，它不依賴 root 應用程式自願配合。是否授予 `su`
權限完全由使用者控制，而非開發者。

### 能力

能力（Capabilities）是 Linux 中用於權限分離的機制。

為了執行權限檢查，傳統的 `UNIX` 實作將程序分為兩類：特權程序（其有效使用者 ID 為 `0`，稱為超級使用者或 root）與非特權程序（其有效 UID
不為零）。特權程序會繞過所有核心權限檢查，而非特權程序則須依其憑證（通常是有效 UID、有效 GID 與附加群組清單）接受完整的權限檢查。

從 Linux 2.2 開始，Linux 將傳統上與超級使用者相關聯的特權劃分為各自獨立的單位，稱為能力（capability），可以個別啟用與停用。

每項能力代表一項或多項特權。例如，`CAP_DAC_READ_SEARCH` 代表可繞過檔案讀取的權限檢查，以及擁有目錄的讀取與執行權限。若有效 UID 為
`0` 的使用者（root 使用者）不具備 `CAP_DAC_READ_SEARCH` 能力或更高權限，就表示即使身為 root，也無法自由讀取檔案。

KernelSU 的 Root 設定檔允許自訂執行 `su` 後 root 程序的能力，藉此授予部分的「root 權限」。與上述 UID 和 GID 不同，某些
root 應用程式要求 UID 為 `0`（使用 `su` 後亦然）。在這種情況下，限制這個 UID 為 `0` 的 root
使用者所具備的能力，即可限制其允許執行的操作。

<!-- tip title -->

強烈建議

Linux
能力的[官方文件](https://man7.org/linux/man-pages/man7/capabilities.7.html)詳細說明了每項能力所代表的功能。若您打算自訂能力，強烈建議您先閱讀這份文件。

<!-- /tip -->

### SELinux

SELinux 是強大的強制存取控制（MAC）機制。它運作的原則是 **預設拒絕**。任何未明確允許的動作都會被拒絕。

SELinux 可以兩種全域模式執行：

1. 寬容模式（Permissive）：拒絕事件會被記錄，但不會強制執行。
2. 強制模式（Enforcing）：拒絕事件會被記錄並強制執行。

<!-- warning -->

現代 Android 系統高度依賴 SELinux
來確保整體系統安全性。強烈建議不要使用任何以「寬容模式」運作的自訂系統，因為相較於完全開放的系統，它並沒有顯著的優勢。

<!-- /warning -->

完整解釋 SELinux 的概念相當複雜，且超出本文件的範圍。建議先透過下列資源瞭解其運作方式：

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

KernelSU 的 Root 設定檔允許自訂執行 `su` 後 root 程序的 SELinux
環境脈絡（context）。可以為此脈絡設定特定的存取控制規則，從而對 root 權限進行精細控制。

在典型情況下，當應用程式執行 `su` 時，會將程序切換至具有 **不受限制存取權** 的 SELinux 網域，例如 `u:r:ksu:s0`。透過 Root
設定檔，可以將此網域切換為自訂網域，例如 `u:r:app1:s0`，並為該網域定義一系列規則：

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

請注意，`allow app1 * * *` 規則僅用於示範。實際上不應大量使用此規則，因為它與寬容模式並無太大差異。

### 權限提升

若 Root 設定檔的設定不當，可能會發生權限提升的情境。Root 設定檔所施加的限制可能會意外失效。

例如，若您授予 ADB shell 使用者 root 權限（這是常見情況），接著又授予某個一般應用程式 root 權限，但將其 Root 設定檔的 UID 設為
2000（也就是 ADB shell 使用者的 UID），這個應用程式只要執行 `su` 命令兩次，就能取得完整的 root 存取權：

1. 第一次執行 `su` 時會套用應用程式設定檔，並切換至 UID `2000`（ADB shell）而非 `0`（root）。
2. 第二次執行 `su` 時，由於目前的 UID 是 `2000`，且設定中已授予 UID `2000`（ADB shell）root
   存取權，應用程式將取得完整的 root 權限。

<!-- tip title -->

提示

您可以啟用 `NO_NEW_PRIVS` 旗標（位於自訂的 `App Profile` 中）。這可以防止程序透過 `su` 命令再次逃逸並提升權限。

不過，此旗標 **僅能** 阻止 KernelSU 為該程序提升權限；程序仍可能透過其他 Linux 機制逃逸。

因此，請務必謹慎設定權限。

<!-- /tip -->

## Non-root profile

### 卸載模組

即使是
MetaModule，也提供了無系統（systemless）機制來修改系統分割區。然而，某些應用程式可能對此行為相當敏感。在這種情況下，我們可以透過設定「卸載模組」選項，為這些應用程式卸載已掛載的模組。

此外，KernelSU 管理員的設定介面提供了「預設卸載模組」選項。此選項預設為 **啟用**，表示除非套用其他設定，否則 KernelSU
或部分模組會為此應用程式卸載模組。如果您不喜歡這項設定，或它影響了某些應用程式，可以選擇下列做法：

1. 保持「預設卸載模組」選項啟用，並針對需要載入模組的應用程式，在應用程式設定檔中個別停用「卸載模組」選項（作為「白名單」）。
2. 停用「預設卸載模組」選項，並針對需要載入模組的應用程式，在應用程式設定檔中個別啟用「卸載模組」選項（作為「黑名單」）。
