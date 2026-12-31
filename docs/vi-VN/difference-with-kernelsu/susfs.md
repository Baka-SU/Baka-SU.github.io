---
sidebar: { group: "Khác biệt với KernelSU", order: 11 }
description: Tìm hiểu cách BakaSU tích hợp SUSFS và những hỗ trợ mà kernel của bạn cần trước khi có thể dùng các cài đặt SUSFS của trình quản lý.
---

# SUSFS

[SUSFS](https://gitlab.com/simonpunk/susfs4ksu) là một bộ bản vá kernel Linux
tùy chọn dành cho KernelSU. Nó thay đổi cách các ứng dụng Android nhìn thấy một
số phần của hệ thống tệp, bao gồm đường dẫn tệp, thông tin mount và siêu dữ liệu
tệp.

## Những gì BakaSU bổ sung {#integration}

BakaSU tích hợp SUSFS vào trình điều khiển, trình quản lý và daemon không gian
người dùng. Trên kernel được hỗ trợ, bạn có thể quản lý SUSFS từ một trang riêng
trong **BakaSU Manager**. Daemon (`ksud`) áp dụng cài đặt của bạn vào kernel.

Kernel quyết định những tính năng nào khả dụng. Hai thiết bị chạy cùng phiên bản
BakaSU Manager có thể hỗ trợ các tùy chọn khác nhau nếu kernel của chúng được
biên dịch khác nhau.

## Yêu cầu về kernel {#requirements}

**Chỉ cài đặt hoặc cập nhật BakaSU Manager không thêm SUSFS vào kernel của
bạn.** Nếu bạn dùng kernel dựng sẵn, hãy xem ghi chú phát hành của nó để biết có
hỗ trợ SUSFS rõ ràng hay không. Một bản build hỗ trợ BakaSU không nhất thiết bao
gồm SUSFS.

Đối với người duy trì kernel, BakaSU cung cấp **SUSFS Inline Hook**
(`CONFIG_KSU_SUSFS`) như một lựa chọn thay thế cho Tracepoint Syscall Redirect
và hook thủ công. Ba chế độ này loại trừ lẫn nhau. Chế độ SUSFS cũng yêu cầu các
bản vá phía kernel tương ứng. Xem [phần SUSFS trong hướng dẫn biên
dịch](/guide/build/#susfs) để biết khả năng tương thích kernel và hướng dẫn biên
dịch.

<!-- warning title -->

Kernel không GKI

SUSFS upstream không còn hỗ trợ kernel không GKI. Việc BakaSU hỗ trợ kernel cũ
không có nghĩa là SUSFS khả dụng trên các kernel đó.

<!-- /warning -->
