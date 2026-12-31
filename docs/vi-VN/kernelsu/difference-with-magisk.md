---
sidebar: { group: KernelSU, order: 5 }
description: Điểm tương đồng và khác biệt giữa module KernelSU và Magisk, bao gồm định dạng module chung, script khởi động và các hành vi đặc thù của KernelSU.
---

# Khác biệt với Magisk {#title}

Module của KernelSU và Magisk có chung một định dạng, nhưng hai hệ thống xử lý
việc cài đặt, mount và khởi động theo cách khác nhau. Nếu muốn module của bạn
hoạt động với cả hai, hãy tính đến những khác biệt dưới đây.

## Điểm tương đồng {#similarities}

- **Định dạng module**: Cả hai đều đóng gói module dưới dạng tệp ZIP với bố cục
  gần như giống hệt nhau.
- **Thư mục cài đặt**: Cả hai đều cài đặt module vào `/data/adb/modules`.
- **Sửa đổi systemless**: Cả hai đều cho phép module thay đổi các tệp hiển thị
  dưới `/system` mà không sửa đổi chính phân vùng đó.
- `post-fs-data.sh` chạy ở cùng giai đoạn và hoạt động giống nhau trong cả hai
  hệ thống.
- `service.sh` cũng chạy ở cùng giai đoạn và hoạt động giống nhau trong cả hai
  hệ thống.
- Cả hai đều sử dụng cùng định dạng `system.prop`.
- Cả hai đều sử dụng cùng định dạng `sepolicy.rule`.
- **BusyBox**: Cả hai đều chạy script ở chế độ độc lập (standalone) của BusyBox.

## Điểm khác biệt {#differences}

Để biết hệ thống nào đang chạy module của bạn, hãy kiểm tra biến môi trường
`KSU`. KernelSU đặt biến này thành `true` trong các script của module, bao gồm
`customize.sh`, `post-fs-data.sh` và `service.sh`.

1. KernelSU không hỗ trợ cài đặt module trong chế độ recovery.
2. KernelSU không tích hợp Zygisk, nhưng bạn có thể chạy các module Zygisk với
   [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext).
3. **Mount module**: Magisk tự xử lý việc mount. KernelSU giao việc này cho một
   [metamodule](/kernelsu/metamodule). Để mount tệp của module, hãy cài đặt một
   metamodule như `meta-overlayfs`.
4. KernelSU cung cấp BusyBox tại `/data/adb/ksu/bin/busybox`, trong khi Magisk
   dùng `/data/adb/magisk/busybox`. **Đường dẫn BusyBox của KernelSU chỉ là chi
   tiết triển khai và có thể thay đổi.**
5. KernelSU chạy `boot-completed.sh` sau khi Android khởi động xong.
6. KernelSU chạy `post-mount.sh` sau khi mount xong các module.
7. KernelSU chạy `emulated-soft-reboot.sh` trước khi dừng các dịch vụ không gian
   người dùng trong một lần [khởi động lại mềm](/kernelsu/module#soft-reboot).
8. KernelSU hỗ trợ [chèn initrc](/kernelsu/module#initrc-injection). Module có
   thể đăng ký dịch vụ Android, định nghĩa trigger thuộc tính và chạy các hành
   động init khác của Android mà không cần sửa đổi phân vùng hệ thống.
9. KernelSU bổ sung một [giai đoạn preinit](/kernelsu/module#preinit) chạy
   **trước khi Android nạp chính sách SELinux và trước khi `init` phân tích
   `init.rc`**. Ở giai đoạn này, module có thể nạp module kernel, chạy chương
   trình liên kết tĩnh hoặc ghi vào `procfs` và `sysfs`.
