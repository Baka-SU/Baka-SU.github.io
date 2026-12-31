---
sidebar: { "label": "Biên dịch kernel BakaSU", "order": 10, "group": "Bắt đầu", "collapsed": true }
description: Cách tích hợp BakaSU vào kernel của bạn.
---

# Cách tích hợp BakaSU {#introduction}

<!-- info -->

Tài liệu này được chuyển thể từ [Tài liệu chính thức của
KernelSU](https://kernelsu.org).

<!-- /info -->

BakaSU có thể được tích hợp vào kernel GKI và không GKI. Hiện tại nó hỗ trợ các
kernel từ <mark>**phiên bản 3.4**</mark> trở lên và về lý thuyết có thể hỗ trợ
các phiên bản cũ hơn.

Do tính **phân mảnh** của kernel không GKI, chúng tôi không có cách biên dịch
chung cho chúng; vì vậy, chúng tôi không thể cung cấp boot.img cho kernel không
GKI. Tuy nhiên, bạn có thể tự biên dịch kernel với BakaSU được tích hợp.

Trước tiên, bạn cần có khả năng biên dịch một kernel có thể khởi động từ mã
nguồn kernel. Nếu kernel không phải mã nguồn mở, việc chạy BakaSU cho thiết bị
của bạn sẽ rất khó khăn.

Nếu bạn có thể biên dịch một kernel có thể khởi động, bạn có thể thêm BakaSU vào
kernel của mình bằng cách làm theo hướng dẫn này.

## Biên dịch kernel đầu tiên của bạn {#build-first-kernel}

<!-- warning -->

Phần này chỉ áp dụng cho thiết bị GKI.

<!-- /warning -->

### Đồng bộ mã nguồn kernel {#sync-kernel-source}

```sh
repo init -u https://android.googlesource.com/kernel/manifest
mv <kernel_manifest.xml> .repo/manifests
repo init -m manifest.xml
repo sync
```

Tệp `<kernel_manifest.xml>` là một manifest xác định duy nhất một bản build, cho
phép bạn tái tạo nó một cách nhất quán. Để làm việc này, bạn nên tải tệp
manifest từ [các bản build phát hành
GKI](https://source.android.com/docs/core/architecture/kernel/gki-release-builds).

### Bắt đầu biên dịch {#start-building}

Vui lòng xem [Biên dịch
kernel](https://source.android.com/docs/setup/build/building-kernels) trước.

Ví dụ, để biên dịch ảnh kernel `aarch64`:

```sh
LTO=thin BUILD_CONFIG=common/build.config.gki.aarch64 build/build.sh
```

<mark>Đừng quên thêm cờ `LTO=thin`; nếu không, quá trình biên dịch có thể thất
bại nếu máy tính của bạn có ít hơn 24 GB bộ nhớ.</mark>

<!-- tip -->

Bắt đầu từ Android 13, kernel được biên dịch bằng `bazel`:

```sh
tools/bazel build --config=fast //common:kernel_aarch64_dist
```

<!-- /tip -->

## Biên dịch kernel với BakaSU được tích hợp {#build-kernel-with-bakasu}

Trước tiên, hãy thêm BakaSU vào cây mã nguồn kernel của bạn:

```sh
curl -LSs "https://raw.githubusercontent.com/Baka-SU/BakaSU/main/kernel/setup.sh" | bash
```

Chọn **một** trong các chế độ hook sau để tích hợp BakaSU vào kernel của bạn:

<!-- danger -->

Ba chế độ hook loại trừ lẫn nhau. Đừng bật nhiều hơn một chế độ.

<!-- /danger -->

### Các chế độ hook {#hook-mode}

#### Tracepoint Syscall Redirect {#tracepoint-syscall-redirect}

Đây là chế độ hook mặc định của BakaSU. KernelSU upstream đã giới thiệu thay đổi
này vào [ngày 22 tháng 3 năm
2026](https://github.com/tiann/KernelSU/commit/225ffbbf6bd48e22c6b232a31e705a538664eade)
và sử dụng nó làm mặc định kể từ
[v3.2.0](https://github.com/tiann/KernelSU/releases/tag/v3.2.0). Nó dùng các
tracepoint GKI để chuyển hướng các lời gọi hệ thống, vì vậy bạn không cần tự tay
chèn hook vào mã nguồn kernel.

Chế độ này chỉ được đảm bảo tương thích với **kernel GKI 2.0 chạy Linux 5.10 trở
lên** trên `arm64-v8a` hoặc `x86_64`. Chỉ phiên bản kernel thôi là không đủ. Đối
với kernel không GKI, GKI 1.0 hoặc ARM 32-bit, hãy dùng hook thủ công được mô tả
bên dưới.

Hãy bật các tùy chọn này trong `defconfig` của thiết bị:

```ini
CONFIG_KSU=y
CONFIG_KSU_TRACEPOINT_HOOK=y
```

#### Hook thủ công {#manual-hook}

Hãy bật các tùy chọn này trong `defconfig` của thiết bị:

```ini
CONFIG_KSU=y
CONFIG_KSU_MANUAL_HOOK=y
```

Sau đó thêm [các hook của BakaSU](manual-integrate.md) vào kernel của bạn và
biên dịch lại.

#### SUSFS {#susfs}

<!-- warning -->

SUSFS **không còn được hỗ trợ** cho kernel không GKI. Nếu bạn muốn dùng SUSFS
trên kernel không GKI, hãy tự tay backport các bản vá từ nhánh
`gki-android12-5.10`.

<!-- /warning -->

<!-- danger -->

Phần mã kernel SUSFS của BakaSU được **cập nhật từ kho lưu trữ SUSFS**. Nếu bạn
gặp lỗi biên dịch hoặc sự cố khởi động, trước tiên hãy KIỂM TRA nhật ký cập nhật
của kho lưu trữ SUSFS.

Nếu bạn chắc chắn rằng mã kernel SUSFS của BakaSU chưa được cập nhật, vui lòng
báo cáo vấn đề này cho BakaSU.

<!-- /danger -->

Hãy bật các tùy chọn này trong `defconfig` của thiết bị:

```ini
CONFIG_KSU=y
CONFIG_KSU_SUSFS=y
```

Sau đó, trong [kho lưu trữ SUSFS](https://gitlab.com/simonpunk/susfs4ksu), hãy
chọn nhánh khớp với phiên bản kernel của bạn và áp dụng **các bản vá phía
kernel** theo hướng dẫn; sau khi thực hiện các thay đổi, hãy biên dịch lại
kernel.
