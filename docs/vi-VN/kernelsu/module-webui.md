---
sidebar: { parent: /kernelsu/module }
description: Xây dựng giao diện web cho module KernelSU bằng HTML, CSS và JavaScript, sử dụng thư mục webroot và API JavaScript do trình quản lý cung cấp.
---

# WebUI module

Ngoài việc thực thi script khởi động và sửa đổi tệp hệ thống, module KernelSU
còn có thể hiển thị giao diện người dùng và tương tác trực tiếp với người dùng.

Module có thể định nghĩa các trang HTML + CSS + JavaScript bằng bất kỳ công nghệ
web nào. Trình quản lý của KernelSU hiển thị các trang này qua WebView và cung
cấp API để tương tác với hệ thống, chẳng hạn như thực thi lệnh shell.

## Thư mục `webroot`

Các tệp tài nguyên web nên được đặt trong thư mục con `webroot` của thư mục gốc
module, và **BẮT BUỘC** phải có một tệp tên là `index.html`, đây là trang đầu
vào của module. Cấu trúc module đơn giản nhất có giao diện web như sau:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Khi cài đặt module, KernelSU sẽ tự động đặt quyền và ngữ cảnh SELinux cho thư
mục này. Nếu bạn không biết mình đang làm gì, đừng tự đặt quyền cho thư mục này!

<!-- /warning -->

Nếu trang của bạn chứa CSS và JavaScript, bạn cũng cần đặt chúng trong thư mục
này.

## API JavaScript

Nếu chỉ là trang hiển thị, nó sẽ hoạt động như một trang web thông thường. Tuy
nhiên, điều quan trọng nhất là KernelSU cung cấp một loạt API hệ thống, cho phép
triển khai các chức năng dành riêng cho module.

KernelSU cung cấp một thư viện JavaScript, được phát hành trên
[npm](https://www.npmjs.com/package/kernelsu) và có thể dùng trong mã JavaScript
của các trang web của bạn.

Ví dụ, bạn có thể thực thi lệnh shell để lấy một cấu hình cụ thể hoặc sửa đổi
một thuộc tính:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

Bạn cũng có thể làm cho trang hiển thị toàn màn hình hoặc hiển thị thông báo
toast.

[Tài liệu API](https://www.npmjs.com/package/kernelsu)

Nếu bạn thấy API hiện có không đáp ứng nhu cầu hoặc bất tiện khi sử dụng, hãy
[đóng góp ý kiến cho chúng tôi tại
đây](https://github.com/tiann/KernelSU/issues)!

## Một vài mẹo

1. Bạn có thể dùng `localStorage` như bình thường để lưu một số dữ liệu, nhưng
   hãy nhớ rằng dữ liệu sẽ mất nếu ứng dụng trình quản lý bị gỡ cài đặt. Nếu cần
   lưu trữ bền vững, bạn sẽ phải tự lưu dữ liệu vào một thư mục cụ thể.
2. Đối với các trang đơn giản, chúng tôi khuyên dùng
   [parceljs](https://parceljs.org/) để đóng gói. Nó không cần cấu hình ban đầu
   và cực kỳ dễ sử dụng. Tuy nhiên, nếu bạn là chuyên gia front-end hoặc có sở
   thích riêng, hãy thoải mái dùng công cụ bạn muốn!
