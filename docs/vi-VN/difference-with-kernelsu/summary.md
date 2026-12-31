---
sidebar: { group: "Khác biệt với KernelSU", order: 8 }
description: So sánh BakaSU và KernelSU, bao gồm hỗ trợ trình quản lý, khả năng tương thích kernel, các kiến trúc, SUSFS và Wear OS.
---

# Tóm tắt

## Điểm tương đồng {#common}

- BakaSU được xây dựng dựa trên [KernelSU](https://github.com/tiann/KernelSU) và
  theo sát các bản cập nhật upstream.
- BakaSU hướng tới việc mô phỏng hành vi của KernelSU trên các phiên bản kernel,
  bao gồm cả cách nó sao chép cơ sở dữ liệu chính sách SELinux.
- BakaSU giữ giao diện giữa kernel và không gian người dùng (UAPI) ổn định và
  giống hệt với KernelSU.

## Điểm khác biệt {#difference}

BakaSU bổ sung các tính năng sau vào KernelSU:

- **[Nhiều trình quản lý](/difference-with-kernelsu/manager-management/)**: Theo
  mặc định, bạn có thể dùng BakaSU Manager song song với KernelSU Manager chính
  thức hoặc KOWSU Manager mà không cần gỡ cài đặt ứng dụng nào.
- **Chữ ký trình quản lý có thể cấu hình**: Khi bật hỗ trợ nhiều trình quản lý,
  bạn có thể lưu thêm một chữ ký trình quản lý đáng tin cậy trong BakaSU
  Manager. Cài đặt này được giữ nguyên qua các lần khởi động lại.
- **Hỗ trợ kernel cũ**: BakaSU hỗ trợ kernel Linux từ phiên bản 3.4 đến bản phát
  hành mainline mới nhất. Trên các thiết bị cũ, bạn cần [tích hợp BakaSU và tự
  biên dịch kernel](/guide/build/).
- **Nhiều kiến trúc**: BakaSU hỗ trợ ARM32, ARM64, x86-64 và RISC-V 64-bit. Mỗi
  chế độ hook có [yêu cầu về kernel và kiến
  trúc](/guide/build/#tracepoint-syscall-redirect) riêng.
- **[Hỗ trợ SUSFS tích hợp](/difference-with-kernelsu/susfs/)**: BakaSU Manager
  cung cấp trang cài đặt riêng cho các kernel có hỗ trợ SUSFS. `ksud` sẽ áp dụng
  các cài đặt.
- **Giao diện trình quản lý và hỗ trợ Wear OS**: BakaSU Manager sử dụng Material
  3 Expressive và có giao diện riêng cho Wear OS. Trên các đồng hồ tương thích,
  bạn cũng có thể dùng chế độ LKM với Tracepoint Syscall Redirect.
- **WebUI module**: BakaSU bổ sung [API Wear
  OS](/difference-with-kernelsu/webui/) cho bố cục đồng hồ, thay đổi tỉ lệ trang
  và nhập liệu xoay.
