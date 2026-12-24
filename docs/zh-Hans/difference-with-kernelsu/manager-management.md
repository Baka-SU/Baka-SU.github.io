---
sidebar: { group: "Difference with KernelSU", order: 10 }
description: 了解如何同时使用 BakaSU 管理器和其他兼容管理器，以及 CONFIG_KSU_MULTI_MANAGER_SUPPORT 对管理器识别的影响。
---

# 多管理器支持

在默认配置下，BakaSU 支持**同时使用多个管理器**。

例如，如果你已经安装了 KernelSU 官方管理器，可以直接安装 BakaSU 管理器，无需卸载或停用原来的管理器。

所有管理器使用同一个 BakaSU 内核驱动，因此在其中一个管理器里更改应用的 Root 权限后，另一个管理器也会受到这项更改的影响。

<!-- tip title -->

BakaSU 如何向用户态报告当前管理器

当你安装了多个管理器时， BakaSU 将会在向用户态报告管理器的 uapi supercall
中报告 **上次使用的管理器**，若尚未打开管理器，则报告 **第一个扫描到的管理器**。

BakaSU 不会向用户态报告是否为 内嵌 LKM，这有助于防止第三方管理器提示更新内嵌 LKM。

<!-- /tip -->

## 启用 {#enabled}

如果你想使用 BakaSU 以外的管理器，请保留默认配置 `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`。

驱动内置了 **BakaSU 管理器**、**KernelSU 官方管理器**和 **KOWSU 管理器**的签名证书信息，可以同时识别多个符合条件的应用。

<!-- warning title -->

KernelSU 管理器的签名要求

KernelSU 采用 RSA 2048 + 仅 v2 签名 进行签名，因此使用非 RSA 2048
或非 v2 签名 / 含有除 v2 签名以外签名的管理器**可能不受支持**

<!-- /warning -->

你还可以在 BakaSU 管理器中额外配置一个受信任的管理器签名。启用该选项后，内核将会在扫描管理器验证签名时，同时验证是否是你指定的签名。

<!-- tip title -->

BakaSU 对管理器包名的检查

当你启用多管理器支持时，固定管理器包名功能将会被禁用，这可能造成更高的安全风险，**启用此功能即代表你知晓此风险并自愿承担可能导致的后果**

<!-- /tip -->

## 禁用 {#disabled}

如果你是内核维护者，希望仅允许 BakaSU 管理器管理设备，可以禁用此选项。

当内核配置为 `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set` 时，内核驱动将只检查 BakaSU
管理器的包名和签名。

第三方管理器仍可保留在设备上，但驱动不再将它们识别为管理器，也不再支持运行时添加管理器签名。

## 在哪里修改 {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` 是**编译时选项**，不是管理器应用中的开关。

你可以在内核 `menuconfig` 的 **KernelSU → Multi KernelSU manager support** 或配置
`defconfig` 中管理此选项。

如果设置了 `CONFIG_KSU_DISABLE_MANAGER=y`，驱动会**完全禁用**管理器 APK 检测，此时无法使用多管理器选项。
