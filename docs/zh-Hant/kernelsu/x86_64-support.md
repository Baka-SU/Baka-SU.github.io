---
sidebar: { parent: /guide/build, order: 10 }
description: 說明如何在 syscall 表強化導致 KernelSU syscall hook 失效的 x86_64 核心上執行 KernelSU，以及如何在支援的修正方式之間做選擇。
---

# x86_64 支援

KernelSU 完整支援 `x86_64` 架構。然而，由於近期上游核心的安全性變更，在現代 `x86_64` 核心上整合 KernelSU
需要額外的處理，才能讓我們的統一 syscall 分派器正常運作。

## 為什麼會失效？

在較新的核心版本中，有一項
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
被引入以強化 syscall 表。這項變更將系統呼叫路徑中的間接分支轉換為一連串直接條件分支。

KernelSU 的 `syscall_hook` 機制仰賴修改 syscall
表中的項目，以便將攔截到的系統呼叫路由至我們的統一分派器。由於新的強化機制改變了 syscall 路徑，核心會忽略這些 syscall 表修改。若
KernelSU 在未妥善處理此限制的情況下嘗試載入並 hook syscall 表，將無法路由呼叫，並會乾淨地中止初始化以避免核心恐慌（kernel
panic）。

## 如何修正？

在 `x86_64` 上有兩種受支援的方式可處理此 syscall hook 問題：

1. 啟用核心編譯選項 `KSU_X86_PATCH_SYSCALL_DISPATCHER`。
2. 繼續使用原有的核心原始碼修補方式。

您只需要使用其中一種，請勿同時套用兩者。

### 選項 1：啟用 `KSU_X86_PATCH_SYSCALL_DISPATCHER`

KernelSU 3.3.0 為 `x86_64` 引入了官方機制：編譯選項 `KSU_X86_PATCH_SYSCALL_DISPATCHER`。

啟用此選項後，KernelSU 會在執行階段動態修補強化過的 syscall 分派器，讓 syscall hook
能在不需要先前核心原始碼修補集的情況下運作。如果您使用 KernelSU 3.3.0 或更新版本編譯核心，建議採用這種方式。

### 選項 2：套用原有的核心原始碼修補檔

如果您不想啟用 `KSU_X86_PATCH_SYSCALL_DISPATCHER`，可以繼續使用原有的核心修補方式。

若要讓 KernelSU 在這些較新的核心上運作，請套用可繞過這項特定 syscall 強化機制的修補檔。

<!-- danger title -->

安全性警告

使用這兩種解決方案中的任何一種，都代表您刻意繞過或削弱了原本用於防禦推測執行漏洞的緩解措施。

這會重新開放系統呼叫的間接分支攻擊面。**如果您執行的是正式伺服器，或嚴格側通道安全性至關重要的系統，請勿使用任何一種解決方案。**
這些方式僅適用於測試環境，在該環境中，透過 KernelSU 取得 root 存取權的優先順序高於這項特定的硬體漏洞緩解措施。

<!-- /danger -->

請在下方選擇並套用符合您核心版本的修補檔。這些修補檔會建立名為 `X86_FEATURE_INDIRECT_SAFE` 的功能，並可透過核心命令列
`syscall_hardening=off` 啟用。
```
適用於核心 6.6：
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

適用於核心 6.12：
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

適用於核心 6.18：
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## 我該選擇哪一種方式？

- 如果您使用 KernelSU 3.3.0 或更新版本，且可以變更 KernelSU 編譯設定，請啟用
  `KSU_X86_PATCH_SYSCALL_DISPATCHER`。
- 如果您偏好保留目前的核心端修補流程，請繼續使用上方的原有原始碼修補檔。

