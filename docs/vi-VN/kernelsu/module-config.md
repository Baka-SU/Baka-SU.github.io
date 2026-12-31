---
sidebar: { parent: /kernelsu/module }
description: Cấu hình key-value tích hợp cho module KernelSU, với các giá trị bền vững và tạm thời được quản lý thông qua lệnh ksud module config.
---

# Cấu hình module

KernelSU cung cấp hệ thống cấu hình tích hợp cho phép module lưu trữ các cài đặt
key-value bền vững hoặc tạm thời. Cấu hình được lưu ở định dạng nhị phân tại
`/data/adb/ksu/module_configs/<module_id>/` với các đặc điểm sau:

## Các loại cấu hình

- **Cấu hình bền vững** (`persist.config`): Tồn tại qua các lần khởi động lại và
  được giữ cho đến khi bị xóa rõ ràng hoặc module bị gỡ cài đặt
- **Cấu hình tạm thời** (`tmp.config`): Tự động bị xóa trong giai đoạn
  post-fs-data ở mỗi lần khởi động

Khi đọc cấu hình, giá trị tạm thời được ưu tiên hơn giá trị bền vững đối với
cùng một khóa.

## Sử dụng cấu hình trong script của module

Tất cả script của module (`post-fs-data.sh`, `service.sh`, `boot-completed.sh`,
v.v.) đều chạy với biến môi trường `KSU_MODULE` được đặt thành ID của module.
Bạn có thể dùng lệnh `ksud module config` để quản lý cấu hình cho module của
mình:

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

## Giới hạn xác thực

Hệ thống cấu hình áp dụng các giới hạn sau:

- **Độ dài khóa tối đa**: 256 byte
- **Độ dài giá trị tối đa**: 1MB (1048576 byte)
- **Số mục cấu hình tối đa**: 32 mục cho mỗi module
- **Định dạng khóa**: Phải khớp với `^[a-zA-Z][a-zA-Z0-9._-]+$` (giống như ID
  module)
  - Phải bắt đầu bằng một chữ cái (a-zA-Z)
  - Có thể chứa chữ cái, số, dấu chấm (`.`), dấu gạch dưới (`_`) hoặc dấu gạch
    nối (`-`)
  - Độ dài tối thiểu: 2 ký tự
- **Định dạng giá trị**: Không có giới hạn - có thể chứa bất kỳ ký tự UTF-8 nào,
  bao gồm xuống dòng, ký tự điều khiển, v.v.
  - Được lưu ở định dạng nhị phân có tiền tố độ dài, đảm bảo xử lý an toàn mọi
    dữ liệu

## Vòng đời

- **Khi khởi động**: Tất cả cấu hình tạm thời bị xóa trong giai đoạn
  post-fs-data
- **Khi gỡ cài đặt module**: Tất cả cấu hình (cả bền vững và tạm thời) được tự
  động xóa bỏ
- Cấu hình được lưu ở định dạng nhị phân với số magic `0x4b53554d` ("KSUM") và
  có kiểm tra phiên bản

## Trường hợp sử dụng

Hệ thống cấu hình lý tưởng cho:

- **Tùy chọn người dùng**: Lưu các cài đặt của module mà người dùng cấu hình qua
  WebUI hoặc script hành động
- **Cờ tính năng**: Bật/tắt các tính năng của module mà không cần cài đặt lại
- **Trạng thái runtime**: Theo dõi trạng thái tạm thời cần được đặt lại khi khởi
  động lại (dùng cấu hình tạm thời)
- **Cài đặt khi cài đặt**: Ghi nhớ các lựa chọn được thực hiện trong quá trình
  cài đặt module
- **Dữ liệu phức tạp**: Lưu JSON, văn bản nhiều dòng, dữ liệu mã hóa Base64 hoặc
  bất kỳ nội dung có cấu trúc nào (tối đa 1MB)

<!-- tip title -->

THỰC HÀNH TỐT NHẤT

- Dùng cấu hình bền vững cho các tùy chọn người dùng cần tồn tại qua các lần
  khởi động lại
- Dùng cấu hình tạm thời cho trạng thái runtime hoặc công tắc tính năng cần được
  đặt lại khi khởi động
- Hãy xác thực giá trị cấu hình trong script của bạn trước khi sử dụng
- Dùng lệnh `ksud module config list` để gỡ lỗi các vấn đề cấu hình

<!-- /tip -->

## Tính năng nâng cao

Hệ thống cấu hình module cung cấp các khóa cấu hình đặc biệt cho các trường hợp
sử dụng nâng cao:

### Ghi đè mô tả module {#overriding-module-description}

Bạn có thể ghi đè động trường `description` từ `module.prop` bằng cách đặt khóa
cấu hình `override.description`:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Khi danh sách module được truy xuất, nếu cấu hình `override.description` tồn
tại, nó sẽ thay thế mô tả gốc từ `module.prop`. Điều này hữu ích cho việc:
- Hiển thị thông tin trạng thái động trong mô tả module
- Hiển thị chi tiết cấu hình runtime cho người dùng
- Cập nhật mô tả dựa trên trạng thái module mà không cần cài đặt lại

### Khai báo các tính năng được quản lý

Module có thể khai báo những tính năng KernelSU mà nó quản lý bằng mẫu cấu hình
`manage.<feature>`. Các tính năng được hỗ trợ tương ứng với enum `FeatureId` nội
bộ của KernelSU:

**Tính năng được hỗ trợ:**
- `su_compat` - Chế độ tương thích SU
- `kernel_umount` - Kernel tự động gỡ mount

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Cách hoạt động:**
- Sự hiện diện của khóa `manage.<feature>` cho biết module đang quản lý tính
  năng đó
- Giá trị cho biết trạng thái mong muốn: `true`/`1` cho bật, `false`/`0` (hoặc
  bất kỳ giá trị nào khác) cho tắt
- Để ngừng quản lý một tính năng, hãy xóa hoàn toàn khóa cấu hình đó

Các tính năng được quản lý được hiển thị thông qua API danh sách module dưới
dạng trường `managedFeatures` (chuỗi phân tách bằng dấu phẩy). Điều này cho
phép:
- Trình quản lý KernelSU phát hiện module nào quản lý những tính năng nào của
  KernelSU
- Ngăn ngừa xung đột khi nhiều module cố gắng quản lý cùng một tính năng
- Phối hợp tốt hơn giữa các module và chức năng cốt lõi của KernelSU

<!-- warning title -->

CHỈ DÙNG CÁC TÍNH NĂNG ĐƯỢC HỖ TRỢ

Chỉ sử dụng các tên tính năng được xác định trước được liệt kê ở trên
(`su_compat`, `kernel_umount`). Chúng tương ứng với các tính năng nội bộ thực tế
của KernelSU. Việc dùng tên tính năng khác sẽ không gây lỗi nhưng không có tác
dụng chức năng nào.

<!-- /warning -->
