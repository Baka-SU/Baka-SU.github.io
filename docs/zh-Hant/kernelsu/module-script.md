---
sidebar: { parent: /kernelsu/module }
description: 一次性指令碼是模組形式的 ZIP 檔，KernelSU 管理員會直接在 root shell 中執行一次，而不是安裝。內容涵蓋套件結構、params.json 與發佈方式。
---

# 一次性指令碼

一次性指令碼是 KernelSU 管理員**執行一次**而非安裝的 ZIP 檔。它的封裝方式與模組相同，但不會在裝置上留下任何東西：管理員會將 ZIP
解壓縮到私人目錄，要求填寫其宣告的參數，顯示 `action.sh` 原始碼，並在 root shell
中執行它。可用於解鎖隱藏設定或匯出日誌等工作；任何需要在開機時執行或修改系統分割區的內容，都應該做成[模組](/kernelsu/module)。

## 套件結構

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` 使用與[模組](/kernelsu/module#module-prop)相同的欄位，並加上 `oneshot`：

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` 的讀取方式與 `metamodule` 相同：忽略前後空白後，值為 `1` 或 `true`（不區分大小寫）。其他任何值，或沒有
`oneshot` 行，都代表一般模組。

請勿放入僅供模組使用的檔案，例如 `post-fs-data.sh`、`service.sh`、`system.prop`、`sepolicy.rule` 或
`system/` 目錄：一次性執行永遠不會使用它們。一次性指令碼不能是元模組。

## 執行指令碼

有兩種方式可以執行一次性指令碼：

- **從模組商店**：[KernelSU Modules](https://modules.kernelsu.org) 登錄中 `kind: script`
  的項目會顯示「Script」徽章與**執行**按鈕，而不是**安裝**。下載內容會依據登錄中的大小與 SHA-256 進行檢查，且
  `module.prop` 必須帶有登錄的 `id`。
- **從本機 ZIP**：如果您從儲存空間選擇單一 ZIP（或從其他應用程式開啟），且其 `module.prop` 含有
  `oneshot=true`，就會開啟執行頁面而不是安裝程式。該頁面也提供**仍以模組方式安裝**。

執行前，管理員會檢查 `module.prop` 中的 `oneshot` 是否以有效的 `id` 宣告，以及 `action.sh` 是否位於 ZIP
根目錄，然後解壓縮 ZIP。絕對路徑、`..`、符號連結與特殊檔案都會被拒絕，解壓縮後的內容上限為 64 MiB 與 4096 個項目。

執行頁面會顯示參數表單、`action.sh` 原始碼，以及此裝置上的上次執行結果。確認後，管理員會在全新 root shell
的全域掛載命名空間中執行指令碼，就像模組的動作按鈕一樣：

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

輸出會像動作輸出般顯示，並可儲存。解壓縮目錄之後會被移除。管理員只會記住上次執行（版本與結束碼）；沒有已安裝狀態，也不會檢查更新。

### 環境變數

| 變數                                               | 值                                                 |
| ------------------------------------------------ | ------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                               |
| `KSU`                                            | `true`                                            |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | KernelSU 版本，與模組相同                                 |
| `KSU_LATE_LOAD`                                  | 僅在[延遲載入模式](/kernelsu/module#late-load-mode)下為 `1` |
| `KSU_MODULE`                                     | 指令碼 ID                                            |
| `KSU_ONESHOT`                                    | `1`，用於區分一次性執行與已安裝模組的動作按鈕                          |
| `MODPATH`                                        | 解壓縮目錄；從這裡讀取您的資料檔案                                 |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                         |
| `KSU_PARAM_<KEY>`                                | 每個參數一個，請參閱 [`params.json`](#params-json)          |

標準輸入為 `/dev/null`，因此指令碼無法互動式讀取輸入；請改為宣告參數。

### 結束碼

| 結束碼   | 意義                   |
| ----- | -------------------- |
| `0`   | 成功。                  |
| `2`   | 不適用於此裝置；會顯示為通知，而非失敗。 |
| 其他任何值 | 失敗。                  |

## `params.json` {#params-json}

`params.json` 為選用檔案，位於 ZIP 根目錄，採用 UTF-8 JSON，大小上限為 64 KiB。管理員會根據它建立表單，並將每個值傳遞給
`action.sh`，環境變數為 `KSU_PARAM_<KEY>`。

```json
{
  "schemaVersion": 1,
  "params": [
    {
      "key": "ENABLE_FASTBOOT",
      "type": "bool",
      "label": "Also enable fastboot",
      "description": "Optional longer help text",
      "default": true
    },
    { "key": "MODE", "type": "enum", "label": "Mode", "default": "a",
      "options": [ { "value": "a", "label": "A" }, { "value": "b" } ] },
    { "key": "NAME", "type": "string", "label": "Name", "default": "", "maxLength": 64,
      "required": false },
    { "key": "COUNT", "type": "int", "label": "Count", "default": 1, "min": 0, "max": 10 }
  ]
}
```

| 欄位              | 規則                                                          |
| --------------- | ----------------------------------------------------------- |
| `schemaVersion` | 必須為 `1`。                                                    |
| `params`        | 最多 16 個參數。                                                  |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`，不可重複。值會以 `KSU_PARAM_<key>` 傳遞給指令碼。 |
| `type`          | `bool`、`enum`、`string` 或 `int`。                             |
| `label`         | 必填，1–200 個字元。標籤會依原樣顯示（單一語言）。                                |
| `description`   | 選填，規則與 `label` 相同。                                          |

依類型而定：

| 類型       | 欄位                                                                                                             | 傳遞方式             |
| -------- | -------------------------------------------------------------------------------------------------------------- | ---------------- |
| `bool`   | `default`：`true` / `false`（預設為 `false`）。                                                                       | `true` / `false` |
| `enum`   | `options`：1–32 個項目 `{value, label?}`；`value` 必須符合 `^[A-Za-z0-9._-]{1,64}$` 且不可重複。`default` 必須是其中一個值（預設為第一個選項）。 | 選項值              |
| `string` | `default`（預設為 `""`）、`maxLength` 為 1–1024（預設 256）、`required`（預設 `false`；除非必填，否則允許空值）。值不可包含 NUL 或換行。             | 依輸入內容            |
| `int`    | 選填的 `min` / `max` 與 `default`（預設為 `min`；若未指定，則 `0` 會取代 `min`）；32 位元有號整數。                                       | 十進位              |

每個參數的 `default` 都必須符合其自身的限制。若 `params.json` 無效，管理員會拒絕執行指令碼。

<!-- warning -->

`string` 值沒有格式檢查。每個值都會以單引號傳遞，因此不會被啟動 `action.sh` 的 shell 展開，但 `action.sh`
在使用前仍必須驗證並加上引號。

<!-- /warning -->

## 範例

```sh
#!/system/bin/sh
# action.sh
MODPATH=${MODPATH:-${0%/*}}

if [ "$(getprop ro.miui.ui.version.name)" = "" ]; then
  echo "Not a MIUI device"
  exit 2
fi

echo "Mode: ${KSU_PARAM_MODE:-a}"
if [ "$KSU_PARAM_ENABLE_FASTBOOT" = "true" ]; then
  sh "$MODPATH/fastboot.sh" || exit 1
fi
echo "Done"
```

## 與較舊管理員的相容性

不支援一次性執行的管理員會將 ZIP 當作一般模組安裝，其動作按鈕會執行 `action.sh`。請確保 `action.sh`
在這種情況下也能運作：此時不會設定 `KSU_ONESHOT`、`MODPATH` 與
`KSU_PARAM_*`，工作目錄則是模組目錄。請退回使用預設值，如上例所示：

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## 發佈

若要在 [KernelSU Modules](https://modules.kernelsu.org) 上發佈一次性指令碼，請設定
`kind: script`（位於 `module.yaml`
中）。登錄規則請參閱[指令碼項目](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script)。
