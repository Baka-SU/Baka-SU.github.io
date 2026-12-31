---
description: "Chọn đúng APK BakaSU Manager cho thiết bị của bạn, so sánh các phương thức cài đặt LKM và AnyKernel3, và tìm hiểu cách vá boot.img thủ công."
sidebar: { "label": "Cài đặt", "order": 0, "group": "Bắt đầu", "collapsed": false }
---

# Cài đặt BakaSU {#install}

<!-- tip -->

Chúng tôi giả định bạn đã có kỹ năng flash firmware cơ bản và kiến thức về khôi
phục thiết bị bị brick, vì vậy phần tài liệu này sẽ không quá chi tiết.

<!-- /tip -->

## Tải trình quản lý {#Get-manager}

Phiên bản Manager phát hành mới nhất: [![Bản phát hành mới
nhất](https://img.shields.io/github/v/release/Baka-SU/BakaSU?label=Release&logo=github)](https://github.com/Baka-SU/BakaSU/releases/latest)

<!-- tip -->

Ngoài ra, bạn có thể tải trình quản lý đang được phát triển qua
[`nightly.link`](https://nightly.link/Baka-SU/BakaSU/workflows/build-manager/main/Manager-release.zip)
hoặc
[`GitHub Action`](https://github.com/BakaSU/BakaSU/actions/workflows/build-manager.yml?query=branch:main).

(Nightly.link cho phép tải tệp mà không cần đăng nhập vào tài khoản GitHub.)

<!-- /tip -->

<!-- warning -->

Ngoại trừ nhánh **main**, tất cả các nhánh khác đều là nhánh thử nghiệm. Trừ khi
được yêu cầu, vui lòng không cung cấp bất kỳ phản hồi nào khi làm việc với các
nhánh này.

<!-- /warning -->

### Các tệp trình quản lý {#manager-files}

Hiện tại, các tệp phát hành của BakaSU có một số ghi chú về tên tệp như sau:

- `arm64` (không có `wear`) được khuyến nghị cho **hầu hết thiết bị**.
- `-wear` là trình quản lý dành cho thiết bị đeo (Wear OS). Không dùng phiên bản
  `-wear` cho thiết bị không phải thiết bị đeo.
- `universal` là APK đa năng tương thích với tất cả kiến trúc được hỗ trợ. Tuy
  nhiên, kích thước tệp của nó lớn hơn đáng kể so với các bản build theo kiến
  trúc, vì vậy nên tải APK khớp với kiến trúc thiết bị của bạn.

## Cài đặt {#Installation}

BakaSU cung cấp hai phương thức cài đặt sau:

### Cài đặt LKM {#LKM}

<!-- tip -->

Phần này đã được chuyển sang [trang này](./install/gki.md#lkm).

<!-- /tip -->

### Cài đặt kernel GKI2/GKI1/Non-GKI (AnyKernel3) {#builtin}

Mặc dù BakaSU Manager có sẵn phương thức cài đặt `AnyKernel3`, tùy chọn này sẽ
không được hiển thị nếu Manager **KHÔNG** có quyền truy cập ROOT. Bạn có thể cần
thực hiện các bước sau để bật nó

1. Flash AnyKernel3 sau khi cài đặt LKM để cấp quyền root.

2. Sử dụng `magiskboot` để vá thủ công boot.img.

#### Vá boot.img thủ công {#manual-patch-boot}

<!-- info title -->

Lưu ý

Phần này được trích từ [Tài liệu chính thức của KernelSU](https://kernelsu.org)

<!-- /info -->

1. [magiskboot](https://github.com/topjohnwu/Magisk/releases)
2. [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci)

Bản build chính thức của `magiskboot` chỉ có thể chạy trên thiết bị Android; nếu
bạn muốn chạy nó trên PC, bạn có thể thử tùy chọn thứ hai.

##### Chuẩn bị

1. Tải `boot.img` gốc của thiết bị. Bạn có thể lấy nó từ nhà sản xuất thiết bị.
   Bạn có thể cần
   [payload-dumper-go](https://github.com/ssut/payload-dumper-go).
2. Giải nén gói AnyKernel3 và lấy tệp `Image`, đây là tệp kernel của KernelSU.

##### Sử dụng magiskboot trên thiết bị Android {#using-magiskboot-on-Android-devices}

1. Tải Magisk mới nhất từ [GitHub
   Releases](https://github.com/topjohnwu/Magisk/releases).
2. Đổi tên `Magisk-*(version).apk` thành `Magisk-*.zip` rồi giải nén.
3. Đẩy `Magisk-*/lib/arm64-v8a/libmagiskboot.so` đến thiết bị của bạn bằng ADB:
   `adb push Magisk-*/lib/arm64-v8a/libmagiskboot.so /data/local/tmp/magiskboot`
4. Đẩy boot.img gốc và Image trong AnyKernel3 đến thiết bị của bạn.
5. Vào shell ADB và chuyển đến thư mục `cd /data/local/tmp/`, sau đó chạy
   `chmod +x magiskboot`
6. Vào shell ADB và chuyển đến thư mục `cd /data/local/tmp/`, thực thi
   `./magiskboot unpack boot.img` để giải nén `boot.img`; bạn sẽ nhận được tệp
   `kernel`, đây là kernel gốc của bạn.
7. Thay thế `kernel` bằng `Image` bằng cách chạy lệnh: `mv -f Image kernel`.
8. Thực thi `./magiskboot repack boot.img` để đóng gói lại ảnh khởi động; bạn sẽ
   nhận được tệp `new-boot.img`, hãy flash tệp này vào thiết bị bằng fastboot.

##### Sử dụng magiskboot trên PC Windows/macOS/Linux {#using-magiskboot-on-PC}

1. Tải tệp nhị phân `magiskboot` tương ứng với hệ điều hành của bạn từ
   [magiskboot_build](https://github.com/ookiineko/magiskboot_build/releases/tag/last-ci).
2. Chuẩn bị `boot.img` gốc và `Image` trên PC của bạn.
3. Chạy `chmod +x magiskboot`.
4. Chuyển đến thư mục tương ứng, thực thi `./magiskboot unpack boot.img` để giải
   nén `boot.img`; bạn sẽ nhận được tệp `kernel`, đây là kernel gốc của bạn.
5. Thay thế `kernel` bằng `Image` bằng cách chạy lệnh: `mv -f Image kernel`.
6. Thực thi `./magiskboot repack boot.img` để đóng gói lại ảnh khởi động; bạn sẽ
   nhận được tệp `new-boot.img`, hãy flash tệp này vào thiết bị bằng fastboot.

<!-- info -->

`magiskboot` chính thức có thể chạy bình thường trong môi trường `Linux`; nếu
bạn là người dùng Linux, bạn có thể dùng bản build chính thức.

<!-- /info -->
