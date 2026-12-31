---
description: "So sánh cài đặt LKM với việc tự biên dịch kernel cho thiết bị OPPO và tìm hiểu vì sao các thay đổi F2FS của OPPO khiến ảnh GKI chung không dùng được."
sidebar:
  { "label": "Thiết bị OPPO", "order": 20, "group": "Bắt đầu", "parent": "/guide/install" }
---

# Thiết bị OPPO

Trang này trình bày quy trình cài đặt BakaSU cho thiết bị OPPO.

<!-- warning -->

Hãy sao lưu dữ liệu quan trọng và chuẩn bị các ảnh hệ thống gốc (stock image)
khớp với phiên bản hệ thống hiện tại của bạn trước khi flash.

<!-- /warning -->

## Cài đặt LKM

Cài đặt LKM giống hệt như trên thiết bị GKI tiêu chuẩn. Xem [Cài đặt LKM cho
thiết bị GKI thông dụng](/guide/install/gki/#lkm).

## Cài đặt GKI

Do những thay đổi của OPPO đối với `f2fs`, không thể sử dụng ảnh GKI chung. Bạn
cần tự biên dịch kernel từ mã nguồn mở của OPPO. Xem [hướng dẫn biên dịch kernel
cho thiết bị GKI](/guide/install/gki/#built-in).

Các dự án sau cũng sử dụng `GitHub Actions` để nhanh chóng biên dịch ảnh kernel
với `BakaSU`.

<!-- devices: oppo_kernel_action_build.json -->
