---
sidebar: { parent: /guide/build, order: 10 }
description: Cách chạy KernelSU trên kernel x86_64 khi việc gia cố bảng syscall làm hỏng hook syscall của KernelSU, và cách chọn giữa các giải pháp được hỗ trợ.
---

# Hỗ trợ x86_64

KernelSU hỗ trợ đầy đủ kiến trúc `x86_64`. Tuy nhiên, do các thay đổi bảo mật
gần đây ở kernel upstream, việc tích hợp KernelSU trên các kernel `x86_64` hiện
đại đòi hỏi xử lý bổ sung để bộ điều phối syscall hợp nhất của chúng tôi hoạt
động đúng.

## Vì sao nó bị hỏng?

Trong các phiên bản kernel mới hơn, một
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
đã được đưa vào để gia cố bảng syscall. Thay đổi này chuyển các nhánh gián tiếp
trong đường gọi hệ thống thành một chuỗi các nhánh điều kiện trực tiếp.

Cơ chế `syscall_hook` của KernelSU dựa vào việc sửa đổi các mục trong bảng
syscall để các lời gọi hệ thống bị chặn có thể được chuyển đến bộ điều phối hợp
nhất của chúng tôi. Vì lớp gia cố mới thay đổi đường dẫn syscall, kernel sẽ bỏ
qua những sửa đổi bảng syscall đó. Nếu KernelSU cố gắng nạp và hook bảng syscall
mà không xử lý đúng hạn chế này, nó sẽ không chuyển được các lời gọi và sẽ hủy
quá trình khởi tạo một cách gọn gàng để tránh kernel panic.

## Cách khắc phục?

Có hai cách được hỗ trợ để xử lý vấn đề hook syscall này trên `x86_64`:

1. Bật tùy chọn biên dịch kernel `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
2. Tiếp tục sử dụng phương pháp vá mã nguồn kernel gốc.

Bạn chỉ cần dùng một trong hai. Đừng áp dụng cả hai cùng lúc.

### Tùy chọn 1: Bật `KSU_X86_PATCH_SYSCALL_DISPATCHER`

KernelSU 3.3.0 đã giới thiệu một cơ chế chính thức cho `x86_64`: tùy chọn biên
dịch `KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Khi bật tùy chọn này, KernelSU sẽ tự động vá bộ điều phối syscall đã được gia cố
ngay lúc chạy để hook syscall có thể hoạt động mà không cần bộ bản vá mã nguồn
kernel trước đó. Đây là cách được khuyến nghị nếu bạn đang biên dịch kernel với
KernelSU 3.3.0 trở lên.

### Tùy chọn 2: Áp dụng các bản vá mã nguồn kernel gốc

Nếu bạn không muốn bật `KSU_X86_PATCH_SYSCALL_DISPATCHER`, bạn có thể tiếp tục
sử dụng phương pháp vá kernel gốc.

Để KernelSU hoạt động trên các kernel mới hơn này, hãy áp dụng bản vá cho phép
bỏ qua lớp gia cố syscall cụ thể này.

<!-- danger title -->

CẢNH BÁO BẢO MẬT

Khi sử dụng một trong hai giải pháp này, bạn đang cố ý bỏ qua hoặc làm suy yếu
một biện pháp giảm thiểu được thiết kế để bảo vệ chống lại các lỗ hổng thực thi
suy đoán.

Điều này mở lại bề mặt tấn công nhánh gián tiếp cho các lời gọi hệ thống.
**Không sử dụng bất kỳ giải pháp nào trong hai giải pháp này nếu bạn đang chạy
máy chủ sản xuất hoặc hệ thống mà bảo mật kênh phụ nghiêm ngặt là yếu tố then
chốt.** Các phương pháp này chỉ dành cho môi trường thử nghiệm, nơi quyền truy
cập root qua KernelSU được ưu tiên hơn biện pháp giảm thiểu lỗ hổng phần cứng cụ
thể này.

<!-- /danger -->

Hãy chọn và áp dụng các bản vá khớp với phiên bản kernel của bạn dưới đây. Các
bản vá này tạo ra một tính năng gọi là `X86_FEATURE_INDIRECT_SAFE` và có thể
được kích hoạt bằng dòng lệnh kernel `syscall_hardening=off`.
```
Dành cho kernel 6.6:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

Dành cho kernel 6.12:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

Dành cho kernel 6.18:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## Tôi nên chọn phương pháp nào?

- Nếu bạn đang dùng KernelSU 3.3.0 trở lên và có thể thay đổi cấu hình biên dịch
  KernelSU, hãy bật `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
- Nếu bạn muốn giữ quy trình vá phía kernel hiện tại, hãy tiếp tục sử dụng các
  bản vá mã nguồn gốc ở trên.

