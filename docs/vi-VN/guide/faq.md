---
description: "Khắc phục lỗi biên dịch MODULE_DEVICE_TABLE và các module BakaSU ngừng hoạt động do phiên bản kernel và trình quản lý không tương thích."
sidebar: { "label": "Câu hỏi thường gặp", "order": 30, "group": "Bắt đầu" }
---

# FAQ

## Lỗi biên dịch khi gọi macro `MODULE_DEVICE_TABLE` {#MODULE-DEVICE-TABLE}

Lỗi xảy ra do `input handler` **trong mã nguồn kernel** bị hỏng, khiến việc kiểm
tra loại tham số và phân tích cú pháp không thể thực hiện bình thường khi gọi
macro.

Vui lòng thêm các lời gọi tương ứng vào mã nguồn kernel theo [tài
liệu](manual-integrate.md#input-hooks)

## Module không hoạt động {#MODULE-NOT-WORKING}

<!-- info title -->

Ghi chú

Phần này chỉ trả lời cho các module yêu cầu thay đổi sepolicy. Các module như
LSPosed/ZygiskNext sẽ gặp vấn đề này.

<!-- /info -->

Kể từ commit [`436d333`](https://github.com/BakaSU/BakaSU/commit/436d333) của
BakaSU trở đi, do việc tái cấu trúc phần sepolicy theo KernelSU upstream, module
có thể không hoạt động **nếu kernel hoặc trình quản lý ở phiên bản thấp hơn
34634 hoặc thuộc phiên bản trước commit này**.

Vui lòng <mark>**nâng cấp cả kernel và trình quản lý** lên phiên bản 34634 trở
lên</mark> để giải quyết vấn đề.
