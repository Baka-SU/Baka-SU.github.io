---
description: "Install BakaSU on a GKI device by patching the correct boot image with BakaSU Manager or the online patcher, then flashing it to the matching partition."
sidebar:
  { "label": "Generic GKI Devices", "order": 0, "group": "Get started", "parent": "/guide/install" }
---

# Các thiết bị GKI Chung

Trang này đề cập đến quy trình cài đặt BakaSU cho các thiết bị GKI chung.

Trước khi bắt đầu, hãy xác định phiên bản kernel và KMI của thiết bị, sau đó đọc
[hướng dẫn cài đặt chung](/guide/install).

## Cài đặt LKM {#lkm}

Sau khi cài đặt Trình quản lý BakaSU, hãy nhấn vào `Chưa Cài đặt` để mở màn hình
cài đặt, sau đó chọn **Vá LKM/cài đặt**.

Chọn tệp ảnh `boot`, `init_boot` hoặc `vendor_boot` khớp với firmware đã được
cài đặt. Trình quản lý sẽ chọn tệp LKM từ KMI của hệ thống, vá tệp ảnh đó, rồi
ghi `KernelSU_patched_*.img` vào thư mục tải xuống.

<!-- info title -->

Các mẹo

Các thiết bị yêu cầu vá `vendor_boot` khá là hiếm, vì vậy thông thường chỉ có
tệp `init_boot` là cần được vá.

<!-- /info -->

Ghi tệp ảnh đã vá vào phân vùng tương ứng của nó, khởi động lại, và mở Trình
quản lý lần nữa để xác nhận trạng thái cài đặt.

<!-- info title -->

Mẹo

Chúng tôi cũng cung cấp một công cụ trực tuyến để vá `init_boot`, `boot` hoặc
`vendor_boot`.

<!-- /info -->

<!-- patcher -->

<!-- warning -->

Tệp ảnh và phân vùng đích phải khớp. Hãy sao lưu dữ liệu quan trọng và chuẩn bị
sẵn các tệp ảnh gốc và công cụ khôi phục trước khi flash.

<!-- /warning -->

## Cài đặt GKI {#built-in}

Xem [Tài liệu của
Google](https://source.android.com/docs/setup/build/building-kernels) và [Hướng
dẫn xây dựng của BakaSU](/guide/build/#introduction) để biết thông tin chi tiết.
