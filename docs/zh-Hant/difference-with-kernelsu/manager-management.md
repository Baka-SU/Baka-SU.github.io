---
sidebar: { group: "Difference with KernelSU", order: 10 }
description: 將 BakaSU Manager 與其他相容的管理員並用，並了解 CONFIG_KSU_MULTI_MANAGER_SUPPORT 會變更哪些行為。
---

# 多重管理員支援

BakaSU 預設允許您**同時使用多個管理員**。

例如，若您已使用官方 KernelSU Manager，可以直接安裝 BakaSU Manager，無須解除安裝或停用原本的應用程式。

所有管理員共用相同的 BakaSU 核心驅動程式。若您在一個管理員中變更某個應用程式的 root 權限，該變更會套用到所有管理員。

<!-- tip title -->

BakaSU 如何回報使用中的管理員

安裝多個管理員時，用於向使用者空間識別管理員的 UAPI supercall
會回報**您最近使用過的管理員**。若您尚未開啟任何管理員，則會回報**驅動程式掃描時找到的第一個管理員**。

BakaSU 不會告知使用者空間可載入核心模組（LKM）是否已內嵌。這有助於避免第三方管理員提示您更新內嵌的 LKM。

<!-- /tip -->

## 啟用 {#enabled}

如果您想使用 BakaSU Manager 以外的管理員，請保留預設設定 `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`。

驅動程式預設會辨識 **BakaSU Manager**、**官方 KernelSU Manager** 與 **KOWSU Manager**
的簽署憑證。它可以同時辨識多個相符的應用程式。

<!-- warning title -->

KernelSU 簽署需求

KernelSU 使用 2048 位元 RSA 金鑰簽署其管理員 APK，且僅使用 APK Signature Scheme
v2。**驅動程式可能不支援使用不同金鑰類型或長度、省略 v2，或將 v2 與其他簽署方案並用的管理員。**

<!-- /warning -->

您可以在 BakaSU Manager 中設定一個額外的受信任管理員簽章。核心掃描管理員時，會同時使用內建簽章與此簽章來檢查每個 APK。

<!-- tip title -->

BakaSU 套件名稱檢查

啟用多重管理員支援會停用固定管理員套件名稱集合的限制，這可能提高安全性風險。**啟用此功能即表示您了解相關風險，並自行承擔後果的責任。**

<!-- /tip -->

## 停用 {#disabled}

如果您維護核心，並想將管理員存取限制為僅限 BakaSU Manager，請停用此選項。

使用 `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set` 時，驅動程式只會檢查 BakaSU Manager
的套件名稱與簽章。

第三方管理員可以保持安裝，但驅動程式不再將其辨識為管理員。您也無法在執行階段新增管理員簽章。

## 變更位置 {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` 是**編譯時選項**，不是管理員應用程式中的開關。

在核心的 `menuconfig` 中，前往 **KernelSU → Multi KernelSU manager support**。您也可以在核心的
`defconfig` 中設定此選項。

設定 `CONFIG_KSU_DISABLE_MANAGER=y` 會**完全停用管理員 APK 偵測**。此時將無法使用多重管理員支援。
