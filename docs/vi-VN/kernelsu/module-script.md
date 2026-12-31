---
sidebar: { parent: /kernelsu/module }
description: Script one-shot là các tệp ZIP kiểu module mà trình quản lý KernelSU chạy một lần trong shell root thay vì cài đặt. Bao gồm bố cục gói, params.json và cách phát hành.
---

# Script one-shot

Script one-shot là tệp ZIP mà trình quản lý KernelSU **chạy một lần** thay vì
cài đặt. Nó được đóng gói giống như module, nhưng không có gì được giữ lại trên
thiết bị: trình quản lý giải nén ZIP vào một thư mục riêng, hỏi các tham số mà
nó khai báo, hiển thị mã nguồn `action.sh` và chạy nó trong shell root. Hãy dùng
nó cho các tác vụ như mở khóa một cài đặt ẩn hoặc xuất log; bất kỳ thứ gì cần
chạy khi khởi động hoặc sửa đổi các phân vùng hệ thống thì nên là một
[module](/kernelsu/module).

## Bố cục gói

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` sử dụng các trường giống như một
[module](/kernelsu/module#module-prop) và bổ sung thêm `oneshot`:

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` được đọc giống như `metamodule`: giá trị, sau khi bỏ qua khoảng trắng
bao quanh, là `1` hoặc `true` (không phân biệt chữ hoa chữ thường). Bất kỳ giá
trị nào khác, hoặc không có dòng `oneshot`, đều có nghĩa là module thông thường.

Đừng đóng gói các tệp chỉ dành cho module như `post-fs-data.sh`, `service.sh`,
`system.prop`, `sepolicy.rule` hoặc thư mục `system/`: chúng không bao giờ được
dùng trong một lần chạy one-shot. Script one-shot không thể là metamodule.

## Chạy script

Có hai cách để chạy một script one-shot:

- **Từ cửa hàng module**: Các mục trong registry [KernelSU
  Modules](https://modules.kernelsu.org) có `kind: script` sẽ hiển thị huy hiệu
  "Script" và nút **Chạy** thay vì **Cài đặt**. Bản tải xuống được đối chiếu với
  kích thước và mã SHA-256 trong registry, và `module.prop` phải mang `id` đã
  đăng ký.
- **Từ tệp ZIP cục bộ**: Nếu bạn chọn một tệp ZIP duy nhất từ bộ nhớ (hoặc mở
  một tệp từ ứng dụng khác) và `module.prop` của nó có `oneshot=true`, trang
  chạy sẽ mở ra thay vì trình cài đặt. Trang này cũng có tùy chọn **Vẫn cài đặt
  như module**.

Trước khi chạy, trình quản lý kiểm tra rằng `module.prop` khai báo `oneshot` với
một `id` hợp lệ và `action.sh` tồn tại ở thư mục gốc của ZIP, sau đó giải nén
ZIP. Đường dẫn tuyệt đối, `..`, liên kết tượng trưng (symlink) và tệp đặc biệt
bị từ chối, và nội dung giải nén được giới hạn ở 64 MiB và 4096 mục.

Trang chạy hiển thị biểu mẫu tham số, mã nguồn `action.sh` và lần chạy gần nhất
trên thiết bị này. Sau khi xác nhận, trình quản lý chạy script trong một shell
root mới ở namespace mount toàn cục, giống như nút Hành động (Action) của
module:

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

Đầu ra được hiển thị giống như đầu ra của Hành động và có thể được lưu lại. Thư
mục giải nén sẽ bị xóa sau đó. Trình quản lý chỉ ghi nhớ lần chạy gần nhất
(phiên bản và mã thoát); không có trạng thái đã cài đặt và không kiểm tra cập
nhật.

### Biến môi trường

| Biến                                             | Giá trị                                                                     |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                                         |
| `KSU`                                            | `true`                                                                      |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | Phiên bản KernelSU, giống như đối với module                                |
| `KSU_LATE_LOAD`                                  | `1` chỉ trong [chế độ late-load](/kernelsu/module#late-load-mode)           |
| `KSU_MODULE`                                     | ID của script                                                               |
| `KSU_ONESHOT`                                    | `1`, để phân biệt lần chạy one-shot với nút Hành động của module đã cài đặt |
| `MODPATH`                                        | thư mục giải nén; hãy đọc các tệp dữ liệu của bạn từ đây                    |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                                                   |
| `KSU_PARAM_<KEY>`                                | mỗi tham số một biến, xem [`params.json`](#params-json)                     |

Stdin là `/dev/null`, vì vậy script không thể đọc dữ liệu nhập một cách tương
tác; hãy khai báo tham số thay thế.

### Mã thoát

| Mã thoát                | Ý nghĩa                                                                          |
| ----------------------- | -------------------------------------------------------------------------------- |
| `0`                     | Thành công.                                                                      |
| `2`                     | Không áp dụng cho thiết bị này; được hiển thị như một thông báo, không phải lỗi. |
| bất kỳ giá trị nào khác | Thất bại.                                                                        |

## `params.json` {#params-json}

`params.json` là tùy chọn. Nó nằm ở thư mục gốc của ZIP, là JSON UTF-8 và có
kích thước tối đa 64 KiB. Trình quản lý tạo biểu mẫu từ nó và truyền mọi giá trị
cho `action.sh` dưới dạng `KSU_PARAM_<KEY>`.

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

| Trường          | Quy tắc                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| `schemaVersion` | Phải là `1`.                                                                                           |
| `params`        | Tối đa 16 tham số.                                                                                     |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`, không trùng lặp. Giá trị được truyền đến script dưới dạng `KSU_PARAM_<key>`. |
| `type`          | `bool`, `enum`, `string` hoặc `int`.                                                                   |
| `label`         | Bắt buộc, 1–200 ký tự. Nhãn được hiển thị nguyên văn (một ngôn ngữ).                                   |
| `description`   | Tùy chọn, cùng quy tắc như `label`.                                                                    |

Theo từng loại:

| Loại     | Trường                                                                                                                                                                                       | Truyền dưới dạng     |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `bool`   | `default`: `true` / `false` (mặc định `false`).                                                                                                                                              | `true` / `false`     |
| `enum`   | `options`: 1–32 mục `{value, label?}`; `value` khớp với `^[A-Za-z0-9._-]{1,64}$` và không trùng lặp. `default` phải là một trong các giá trị (mặc định: tùy chọn đầu tiên).                  | giá trị của tùy chọn |
| `string` | `default` (mặc định `""`), `maxLength` 1–1024 (mặc định 256), `required` (mặc định `false`; giá trị rỗng được cho phép trừ khi bắt buộc). Giá trị không được chứa NUL hoặc ký tự xuống dòng. | như đã nhập          |
| `int`    | Tùy chọn `min` / `max` và `default` (mặc định là `min`, hoặc `0` nếu không có `min`); số nguyên có dấu 32-bit.                                                                               | hệ thập phân         |

`default` của mỗi tham số phải thỏa mãn các ràng buộc của chính nó. Nếu
`params.json` không hợp lệ, trình quản lý sẽ từ chối chạy script.

<!-- warning -->

Không có kiểm tra định dạng đối với giá trị `string`. Mọi giá trị được truyền
trong dấu nháy đơn, nên shell khởi chạy `action.sh` không bao giờ mở rộng nó,
nhưng `action.sh` vẫn phải xác thực và đặt trong dấu nháy khi sử dụng.

<!-- /warning -->

## Ví dụ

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

## Tương thích với các trình quản lý cũ hơn

Các trình quản lý không hỗ trợ one-shot sẽ cài đặt ZIP như một module thông
thường, với nút Hành động chạy `action.sh`. Hãy đảm bảo `action.sh` cũng hoạt
động trong trường hợp đó: khi ấy `KSU_ONESHOT`, `MODPATH` và `KSU_PARAM_*` không
được đặt và thư mục làm việc là thư mục module. Hãy quay về giá trị mặc định,
như trong ví dụ trên:

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## Phát hành

Để phát hành một script one-shot trên [KernelSU
Modules](https://modules.kernelsu.org), hãy đặt `kind: script` trong
`module.yaml`. Xem [Các mục
script](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script)
để biết quy tắc của registry.
