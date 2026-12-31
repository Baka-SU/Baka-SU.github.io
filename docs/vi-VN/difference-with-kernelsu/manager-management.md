---
sidebar: { group: "Khác biệt với KernelSU", order: 10 }
description: Sử dụng BakaSU Manager cùng với các trình quản lý tương thích khác và hiểu những gì CONFIG_KSU_MULTI_MANAGER_SUPPORT thay đổi.
---

# Hỗ trợ nhiều trình quản lý

Theo mặc định, BakaSU cho phép bạn sử dụng **nhiều trình quản lý cùng lúc**.

Ví dụ, nếu bạn đã dùng KernelSU Manager chính thức, bạn có thể cài đặt BakaSU
Manager song song mà không cần gỡ cài đặt hoặc tắt ứng dụng gốc.

Tất cả trình quản lý đều sử dụng chung trình điều khiển kernel BakaSU. Nếu bạn
thay đổi quyền root của một ứng dụng trong một trình quản lý, thay đổi đó sẽ áp
dụng cho tất cả trình quản lý.

<!-- tip title -->

Cách BakaSU báo cáo trình quản lý đang hoạt động

Khi có nhiều trình quản lý được cài đặt, lời gọi hệ thống siêu gọi (supercall)
UAPI dùng để nhận diện trình quản lý với không gian người dùng sẽ báo cáo
**trình quản lý bạn đã dùng gần đây nhất**. Nếu bạn chưa mở trình quản lý nào,
nó sẽ báo cáo **trình quản lý đầu tiên mà trình điều khiển tìm thấy trong quá
trình quét**.

BakaSU không cho không gian người dùng biết liệu module kernel có thể nạp (LKM)
có được nhúng hay không. Điều này giúp ngăn các trình quản lý bên thứ ba nhắc
bạn cập nhật LKM nhúng.

<!-- /tip -->

## Được bật {#enabled}

Hãy giữ cài đặt mặc định `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y` nếu bạn muốn dùng
một trình quản lý khác ngoài BakaSU Manager.

Theo mặc định, trình điều khiển nhận diện chứng chỉ ký của **BakaSU Manager**,
**KernelSU Manager chính thức** và **KOWSU Manager**. Nó có thể nhận diện nhiều
ứng dụng phù hợp cùng lúc.

<!-- warning title -->

Yêu cầu về chữ ký của KernelSU

KernelSU ký APK trình quản lý của mình bằng khóa RSA 2048-bit và chỉ dùng Lược
đồ chữ ký APK v2. **Trình điều khiển có thể không hỗ trợ các trình quản lý dùng
loại khóa hoặc độ dài khóa khác, bỏ qua v2 hoặc kết hợp v2 với lược đồ ký
khác.**

<!-- /warning -->

Bạn có thể cấu hình thêm một chữ ký trình quản lý đáng tin cậy trong BakaSU
Manager. Khi kernel quét các trình quản lý, nó kiểm tra từng APK đối chiếu với
chữ ký này cũng như các chữ ký tích hợp sẵn.

<!-- tip title -->

Kiểm tra tên gói của BakaSU

Việc bật hỗ trợ nhiều trình quản lý sẽ vô hiệu hóa giới hạn đối với một tập tên
gói trình quản lý cố định. Điều này có thể làm tăng rủi ro bảo mật. **Khi bật
tính năng này, bạn xác nhận rủi ro và chấp nhận trách nhiệm về các hậu quả.**

<!-- /tip -->

## Bị tắt {#disabled}

Nếu bạn duy trì một kernel và muốn giới hạn quyền truy cập của trình quản lý chỉ
cho BakaSU Manager, hãy tắt tùy chọn này.

Với `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set`, trình điều khiển chỉ kiểm
tra tên gói và chữ ký của BakaSU Manager.

Các trình quản lý bên thứ ba có thể vẫn được cài đặt, nhưng trình điều khiển sẽ
không còn nhận diện chúng là trình quản lý nữa. Bạn cũng không thể thêm chữ ký
trình quản lý khi chạy.

## Nơi thay đổi {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` là một **tùy chọn lúc biên dịch**, không phải
công tắc trong ứng dụng trình quản lý.

Trong `menuconfig` của kernel, hãy vào **KernelSU → Multi KernelSU manager
support**. Bạn cũng có thể đặt tùy chọn trong `defconfig` của kernel.

Đặt `CONFIG_KSU_DISABLE_MANAGER=y` sẽ **tắt hoàn toàn việc phát hiện APK trình
quản lý**. Khi đó, hỗ trợ nhiều trình quản lý không khả dụng.
