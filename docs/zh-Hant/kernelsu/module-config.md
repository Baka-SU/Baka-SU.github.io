---
sidebar: { parent: /kernelsu/module }
description: KernelSU 模組的內建鍵值設定，可透過 ksud module config 命令管理持久與暫存的值。
---

# 模組設定

KernelSU 提供內建的設定系統，可讓模組儲存持久或暫存的鍵值設定。設定以二進位格式儲存於
`/data/adb/ksu/module_configs/<module_id>/`，具有下列特性：

## 設定類型

- **持久設定**（`persist.config`）：在重新開機後仍會保留，直到明確刪除或模組被解除安裝為止
- **暫存設定**（`tmp.config`）：每次開機時在 post-fs-data 階段自動清除

讀取設定時，相同鍵的暫存值優先於持久值。

## 在模組指令碼中使用設定

所有模組指令碼（`post-fs-data.sh`、`service.sh`、`boot-completed.sh` 等）執行時，`KSU_MODULE`
環境變數都會設為模組 ID。您可以使用 `ksud module config` 命令管理模組的設定：

```bash
# Get a configuration value
value=$(ksud module config get my_setting)

# Set a persistent configuration value
ksud module config set my_setting "some value"

# Set a temporary configuration value (cleared on reboot)
ksud module config set --temp runtime_state "active"

# Set value from stdin (useful for multiline or complex data)
ksud module config set my_key <<EOF
multiline
text value
EOF

# Or pipe from command
echo "value" | ksud module config set my_key

# Explicit stdin flag
cat file.json | ksud module config set json_data --stdin

# List all configuration entries (merged persist + temp)
ksud module config list

# Delete a configuration entry
ksud module config delete my_setting

# Delete a temporary configuration entry
ksud module config delete --temp runtime_state

# Clear all persistent configurations
ksud module config clear

# Clear all temporary configurations
ksud module config clear --temp
```

## 驗證限制

設定系統強制執行下列限制：

- **鍵長度上限**：256 位元組
- **值長度上限**：1MB（1048576 位元組）
- **設定項目上限**：每個模組 32 個
- **鍵格式**：必須符合 `^[a-zA-Z][a-zA-Z0-9._-]+$`（與模組 ID 相同）
  - 必須以字母（a-zA-Z）開頭
  - 可包含字母、數字、點（`.`）、底線（`_`）或連字號（`-`）
  - 長度下限：2 個字元
- **值格式**：沒有限制——可包含任何 UTF-8 字元，包括換行、控制字元等。
  - 以帶有長度前置的二進位格式儲存，確保所有資料都能安全處理

## 生命週期

- **開機時**：所有暫存設定都會在 post-fs-data 階段清除
- **模組解除安裝時**：所有設定（包含持久與暫存）都會自動移除
- 設定以二進位格式儲存，包含魔術數字 `0x4b53554d`（"KSUM"）與版本驗證

## 使用案例

設定系統非常適合用於：

- **使用者偏好**：儲存使用者透過 WebUI 或動作指令碼設定的模組設定
- **功能旗標**：啟用或停用模組功能，無須重新安裝
- **執行階段狀態**：追蹤應在重新開機時重設的暫存狀態（使用暫存設定）
- **安裝設定**：記住模組安裝時所做的選擇
- **複雜資料**：儲存 JSON、多行文字、Base64 編碼資料或任何結構化內容（上限 1MB）

<!-- tip title -->

最佳實務

- 對於應在重新開機後保留的使用者偏好，請使用持久設定
- 對於應在開機時重設的執行階段狀態或功能切換，請使用暫存設定
- 在指令碼中使用設定值前，先驗證這些值
- 使用 `ksud module config list` 命令來偵錯設定問題

<!-- /tip -->

## 進階功能

模組設定系統為進階使用案例提供特殊設定鍵：

### 覆寫模組說明 {#overriding-module-description}

您可以動態覆寫 `description` 欄位（定義於 `module.prop` 中），方法是設定 `override.description` 設定鍵：

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

取得模組清單時，若 `override.description` 設定存在，它會取代 `module.prop` 中的原始說明。這適用於：
- 在模組說明中顯示動態狀態資訊
- 向使用者顯示執行階段設定詳情
- 根據模組狀態更新說明，無須重新安裝

### 宣告受管理功能

模組可以使用 `manage.<feature>` 設定模式，宣告自己管理哪些 KernelSU 功能。支援的功能對應 KernelSU 內部的
`FeatureId` 列舉：

**支援的功能：**
- `su_compat` - SU 相容模式
- `kernel_umount` - 核心自動卸載

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**運作方式：**
- 存在 `manage.<feature>` 鍵表示該模組正在管理此功能
- 其值表示期望的狀態：`true`/`1` 代表啟用，`false`/`0`（或任何其他值）代表停用
- 若要停止管理某項功能，請完全刪除該設定鍵

受管理功能會透過模組清單 API 以 `managedFeatures` 欄位（以逗號分隔的字串）公開。這可讓：
- KernelSU 管理員偵測哪些模組管理哪些 KernelSU 功能
- 避免多個模組嘗試管理同一功能時發生衝突
- 讓模組與 KernelSU 核心功能之間有更好的協調

<!-- warning title -->

僅限支援的功能

請僅使用上方列出的預先定義功能名稱（`su_compat`、`kernel_umount`）。這些名稱對應實際的 KernelSU
內部功能。使用其他功能名稱不會造成錯誤，但也不具任何功能用途。

<!-- /warning -->
