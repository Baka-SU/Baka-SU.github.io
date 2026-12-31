---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Hướng dẫn phát triển module KernelSU, bao gồm bố cục module, module.prop, trình cài đặt customize.sh, script khởi động, khởi động lại mềm và chế độ late-load.
---

# Hướng dẫn mô-đun

KernelSU cung cấp một cơ chế mô-đun giúp đạt được hiệu quả sửa đổi thư mục hệ
thống trong khi vẫn duy trì tính toàn vẹn của phân vùng system. Cơ chế này
thường được gọi là "systemless".

Cơ chế mô-đun của KernelSU gần giống với Magisk. Nếu bạn đã quen với việc phát
triển mô-đun Magisk thì việc phát triển các mô-đun KernelSU cũng rất tương tự.
Bạn có thể bỏ qua phần giới thiệu các mô-đun bên dưới và chỉ cần đọc
[difference-with-magisk](/kernelsu/difference-with-magisk).

<!-- warning title -->

METAMODULE CHỈ CẦN THIẾT ĐỂ SỬA ĐỔI TỆP HỆ THỐNG

KernelSU sử dụng kiến trúc [metamodule](/kernelsu/metamodule) để mount thư mục
`system`. **Chỉ khi module của bạn cần sửa đổi tệp `/system`** (thông qua thư
mục `system`), bạn mới cần cài đặt metamodule (như
[meta-overlayfs](https://github.com/tiann/KernelSU/releases)). Các tính năng
module khác như scripts, quy tắc sepolicy và system.prop hoạt động mà không cần
metamodule.

<!-- /warning -->

## WebUI

KernelSU modules support displaying interfaces and interacting with users. Xem
[tài liệu WebUI](/kernelsu/module-webui) để biết thêm chi tiết.

## Cấu hình module

KernelSU cung cấp hệ thống cấu hình tích hợp cho phép các module lưu trữ các cài
đặt key-value liên tục hoặc tạm thời. Để biết thêm chi tiết, xem [tài liệu Cấu
hình module](/kernelsu/module-config).

## Script chạy một lần

ZIP module cũng có thể là script chạy một lần, được trình quản lý KernelSU chạy
một lần thay vì cài đặt. Để biết thêm chi tiết, xem [tài liệu Script chạy một
lần](/kernelsu/module-script).

## Busybox

KernelSU cung cấp tính năng nhị phân BusyBox hoàn chỉnh (bao gồm hỗ trợ SELinux
đầy đủ). Tệp thực thi được đặt tại `/data/adb/ksu/bin/busybox`. BusyBox của
KernelSU hỗ trợ "ASH Standalone Shell Mode" có thể chuyển đổi thời gian chạy.
Standalone mode này có nghĩa là khi chạy trong shell `ash` của BusyBox, mọi lệnh
sẽ trực tiếp sử dụng applet trong BusyBox, bất kể cái gì được đặt là `PATH`. Ví
dụ: các lệnh như `ls`, `rm`, `chmod` sẽ **KHÔNG** sử dụng những gì có trong
`PATH` (trong trường hợp Android theo mặc định, nó sẽ là `/system/bin/ls`,
` /system/bin/rm` và `/system/bin/chmod` tương ứng), nhưng thay vào đó sẽ gọi
trực tiếp các ứng dụng BusyBox nội bộ. Điều này đảm bảo rằng các tập lệnh luôn
chạy trong môi trường có thể dự đoán được và luôn có bộ lệnh đầy đủ cho dù nó
đang chạy trên phiên bản Android nào. Để buộc lệnh _not_ sử dụng BusyBox, bạn
phải gọi tệp thực thi có đường dẫn đầy đủ.

Mỗi tập lệnh shell đơn lẻ chạy trong ngữ cảnh của KernelSU sẽ được thực thi
trong shell `ash` của BusyBox với standalone mode được bật. Đối với những gì
liên quan đến nhà phát triển bên thứ 3, điều này bao gồm tất cả các tập lệnh
khởi động và tập lệnh cài đặt mô-đun.

Đối với những người muốn sử dụng tính năng "Standalone mode" này bên ngoài
KernelSU, có 2 cách để kích hoạt tính năng này:

1. Đặt biến môi trường `ASH_STANDALONE` thành `1`<br>Ví dụ:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Chuyển đổi bằng các tùy chọn dòng
   lệnh:<br>`/data/adb/ksu/bin/busybox sh -o độc lập <script>`

Để đảm bảo tất cả shell `sh` tiếp theo được thực thi cũng chạy ở standalone
mode, tùy chọn 1 là phương thức ưu tiên (và đây là những gì KernelSU và KernelSU
manager sử dụng nội bộ) vì các biến môi trường được kế thừa xuống các tiến trình
con.

<!-- tip title -->

sự khác biệt với Magisk

BusyBox của KernelSU hiện sử dụng tệp nhị phân được biên dịch trực tiếp từ dự án
Magisk. **Cảm ơn Magisk!** Bạn không cần lo về tính tương thích của các tập lệnh
BusyBox giữa Magisk và KernelSU vì cả hai dùng cùng một bản BusyBox.

<!-- /tip -->

## Mô-đun hạt nhânSU

Mô-đun KernelSU là một thư mục được đặt trong `/data/adb/modules` với cấu trúc
bên dưới:

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  <--- Thư mục được đặt tên bằng ID của mô-đun
│   │
│   │      *** Nhận Dạng Mô-đun ***
│   │
│   ├── module.prop         <--- Tệp này lưu trữ metadata của mô-đun
│   │
│   │      *** Nội Dung Chính ***
│   │
│   ├── system              <--- Thư mục này sẽ được gắn kết nếu skip_mount không tồn tại
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** Cờ Trạng Thái ***
│   │
│   ├── skip_mount          <--- Nếu tồn tại, KernelSU sẽ KHÔNG gắn kết thư mục hệ thống của bạn
│   ├── disable             <--- Nếu tồn tại, mô-đun sẽ bị vô hiệu hóa
│   ├── remove              <--- Nếu tồn tại, mô-đun sẽ bị xóa trong lần khởi động lại tiếp theo
│   │
│   │      *** Tệp Tùy Chọn ***
│   │
│   ├── post-fs-data.sh     <--- Tập lệnh này sẽ được thực thi trong post-fs-data
│   ├── post-mount.sh       <--- Tập lệnh này sẽ được thực thi trong post-mount
│   ├── service.sh          <--- Tập lệnh này sẽ được thực thi trong dịch vụ late_start
│   ├── boot-completed.sh   <--- Tập lệnh này sẽ được thực thi khi khởi động xong
|   ├── uninstall.sh        <--- Tập lệnh này sẽ được thực thi khi KernelSU xóa mô-đun của bạn
│   ├── system.prop         <--- Các thuộc tính trong tệp này sẽ được tải dưới dạng thuộc tính hệ thống bằng resetprop
│   ├── sepolicy.rule       <--- Quy tắc riêng biệt tùy chỉnh bổ sung
│   ├── initrc/             <--- Các tệp .rc trong thư mục này sẽ được chèn vào init.rc khi khởi động
│   │   ├── myservice.rc
│   │   └── ...
│   │
│   │      *** Được Tạo Tự Động, KHÔNG TẠO HOẶC SỬA ĐỔI THỦ CÔNG ***
│   │
│   ├── vendor              <--- Một liên kết tượng trưng đến $MODID/system/vendor
│   ├── product             <--- Một liên kết tượng trưng đến $MODID/system/product
│   ├── system_ext          <--- Một liên kết tượng trưng đến $MODID/system/system_ext
│   │
│   │      *** Mọi tập tin / thư mục bổ sung đều được phép ***
│   │
│   ├── ...
│   └── ...
|
├── another_module
│   ├── .
│   └── .
├── .
├── .
```

<!-- tip title -->

sự khác biệt với Magisk

KernelSU không có hỗ trợ tích hợp cho Zygisk nên không có nội dung liên quan đến
Zygisk trong mô-đun. Tuy nhiên, bạn có thể sử dụng
[ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) để hỗ trợ các mô-đun Zygisk.
Trong trường hợp này, nội dung của mô-đun Zygisk giống hệt với nội dung được
Magisk hỗ trợ.

<!-- /tip -->

### module.prop

module.prop là tệp cấu hình cho mô-đun. Trong KernelSU, nếu một mô-đun không
chứa tệp này, nó sẽ không được nhận dạng là mô-đun. Định dạng của tập tin này
như sau:

```txt
id=<string>
name=<string>
version=<string>
versionCode=<int>
author=<string>
description=<string>
updateJson=<url> (optional)
actionIcon=<path> (optional)
webuiIcon=<path> (optional)
```

- `id` phải khớp với biểu thức chính quy này: `^[a-zA-Z][a-zA-Z0-9._-]+$`<br> ví
  dụ: ✓ `a_module`, ✓ `a.module`, ✓ `module-101`, ✗ `a module`, ✗ `1_module`, ✗
  `-a-module`<br> Đây là **mã định danh duy nhất** của mô-đun của bạn. Bạn không
  nên thay đổi nó sau khi được xuất bản.
- `versionCode` phải là **số nguyên**. Điều này được sử dụng để so sánh các
  phiên bản.
- Các chuỗi khác không được đề cập ở trên có thể là chuỗi **một dòng** bất kỳ.
- Đảm bảo sử dụng kiểu ngắt dòng `UNIX (LF)` chứ không phải `Windows (CR+LF)`
  hoặc `Macintosh (CR)`.
- `actionIcon` và `webuiIcon` là các đường dẫn hình ảnh tùy chọn, được dùng làm
  biểu tượng mặc định cho phím tắt hành động và phím tắt WebUI của mô-đun trong
  ứng dụng quản lý. Các đường dẫn này phải là đường dẫn tương đối so với thư mục
  gốc của mô-đun. Ví dụ, `actionIcon=icon/icon.png` sẽ được ánh xạ thành
  `<MODDIR>/icon/icon.png`.

<!-- tip title -->

MÔ TẢ ĐỘNG

Trường `description` có thể được ghi đè động khi chạy bằng hệ thống cấu hình
mô-đun. Xem [Ghi đè Mô tả
Mô-đun](/kernelsu/module-config#overriding-module-description) để biết chi tiết.

<!-- /tip -->

### Tập lệnh Shell

Vui lòng đọc phần [Boot Scripts](#boot-scripts) để hiểu sự khác biệt giữa
`post-fs-data.sh` và `service.sh`. Đối với hầu hết các nhà phát triển mô-đun,
`service.sh` sẽ đủ tốt nếu bạn chỉ cần chạy tập lệnh khởi động, nếu bạn cần chạy
tập lệnh sau khi khởi động xong, vui lòng sử dụng `boot-completed.sh`. Nếu bạn
muốn làm gì đó sau khi gắn các lớp phủ, vui lòng sử dụng `post-mount.sh`.

Trong tất cả các tập lệnh của mô-đun của bạn, vui lòng sử dụng `MODDIR=${0%/*}`
để lấy đường dẫn thư mục cơ sở của mô-đun của bạn; **KHÔNG** mã hóa cứng đường
dẫn mô-đun của bạn trong tập lệnh.

<!-- tip title -->

sự khác biệt với Magisk

Bạn có thể sử dụng biến môi trường KSU để xác định xem tập lệnh đang chạy trong
KernelSU hay Magisk. Nếu chạy trong KernelSU, giá trị này sẽ được đặt thành
true.

<!-- /tip -->

<!-- tip title -->

KHÁC BIỆT SO VỚI KERNELSU

Bạn có thể dùng biến môi trường `BAKASU` để xác định xem script có đang chạy
trong BakaSU hay không. Nếu đang chạy trong BakaSU, giá trị này sẽ được đặt
thành `true`.

<!-- /tip -->

### thư mục `system`

Nội dung của thư mục này sẽ được phủ lên trên phân vùng /system của hệ thống sau
khi hệ thống được khởi động. Điều này có nghĩa rằng:

1. Các file có cùng tên với các file trong thư mục tương ứng trong hệ thống sẽ
   bị ghi đè bởi các file trong thư mục này.
2. Các thư mục có cùng tên với thư mục tương ứng trong hệ thống sẽ được gộp với
   các thư mục trong thư mục này.

YÊU CẦU METAMODULE

Thư mục `system` chỉ được mount nếu bạn đã cài đặt metamodule cung cấp chức năng
mounting (như `meta-overlayfs`). Metamodule xử lý cách các module được mount.
Xem [Hướng dẫn Metamodule]{1} để biết thêm thông tin.

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

Nếu bạn muốn xóa một tập tin hoặc thư mục trong thư mục hệ thống gốc, bạn cần
tạo một tập tin có cùng tên với tập tin/thư mục trong thư mục mô-đun bằng cách
sử dụng `mknod filename c 0 0`. Bằng cách này, hệ thống lớp phủ sẽ tự động
"whiteout" (Xóa trắng) tệp này như thể nó đã bị xóa (phân vùng /system không
thực sự bị thay đổi).

Bạn cũng có thể khai báo một biến có tên `REMOVE` chứa danh sách các thư mục
trong `customize.sh` để thực hiện các thao tác xóa và KernelSU sẽ tự động thực
thi `mknod <TARGET> c 0 0` trong các thư mục tương ứng của mô-đun. Ví dụ:

Danh sách trên sẽ thực thi `mknod $MODPATH/system/app/YouTuBe c 0 0` và
`mknod $MODPATH/system/app/Bloatware c 0 0`; và `/system/app/YouTube` và
`/system/app/Bloatware` sẽ bị xóa sau khi mô-đun này có hiệu lực.

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Nếu bạn muốn thay thế một thư mục trong hệ thống, bạn cần tạo một thư mục có
cùng đường dẫn trong thư mục mô-đun của mình, sau đó đặt thuộc tính
`setfattr -ntrust.overlay.opaque -v y <TARGET>` cho thư mục này. Bằng cách này,
hệ thống Overlayfs sẽ tự động thay thế thư mục tương ứng trong hệ thống (mà
không thay đổi phân vùng /system).

<!-- tip title -->

Bạn có thể khai báo một biến có tên `REPLACE` trong tệp `customize.sh` của mình,
bao gồm danh sách các thư mục sẽ được thay thế và KernelSU sẽ tự động thực hiện
các thao tác tương ứng trong thư mục mô-đun của bạn. Ví dụ:

REPLACE=" /system/app/YouTube /system/app/Bloatware "

<!-- /tip -->

Danh sách này sẽ tự động tạo các thư mục `$MODPATH/system/app/YouTube` và
`$MODPATH/system/app/Bloatware`, sau đó thực thi
`setfattr -ntrusted.overlay.opaque -v y $MODPATH/system/app/ YouTube` và
`setfattr -n Trust.overlay.opaque -v y $MODPATH/system/app/Bloatware`. Sau khi
mô-đun có hiệu lực, `/system/app/YouTube` và `/system/app/Bloatware` sẽ được
thay thế bằng các thư mục trống.

### system.prop

Tệp này có cùng định dạng với `build.prop`. Mỗi dòng bao gồm `[key]=[value]`.

### sepolicy.rule

Nếu mô-đun của bạn yêu cầu một số bản vá lỗi chính sách bổ sung, vui lòng thêm
các quy tắc đó vào tệp này. Mỗi dòng trong tệp này sẽ được coi là một tuyên bố
chính sách.

### Chèn initrc (initrc Injection) {#initrc-injection}

KernelSU cung cấp cơ chế chèn các chỉ thị Android Init RC tùy chỉnh vào
`init.rc` của hệ thống. Điều này cho phép các mô-đun đăng ký các dịch vụ Android
tùy chỉnh, thiết lập trình kích hoạt thuộc tính hoặc thực hiện các hành động
ngôn ngữ Init khác mà không cần sửa đổi phân vùng hệ thống.

Trong quá trình khởi động, mô-đun hạt nhân KernelSU chặn các lệnh gọi hệ thống
`read()` và `fstat()`. Khi quá trình init của Android đọc
`/system/etc/init/hw/init.rc`, KernelSU sẽ thêm nội dung RC tùy chỉnh vào cuối
tệp một cách minh bạch. Quá trình init phân tích các chỉ thị được chèn này giống
như nội dung init.rc gốc.

Ở phía không gian người dùng, ksud nối tất cả các tệp `.rc` từ các mô-đun đã bật
thành một tệp `modules.rc` duy nhất, được lưu trữ trên phân vùng `/metadata`.
Tệp này tự động được tạo lại bất cứ khi nào trạng thái của mô-đun thay đổi (cài
đặt, bật, tắt, gỡ cài đặt, v.v.).

#### Tệp initrc của mô-đun

Tạo một thư mục con `initrc/` trong thư mục mô-đun của bạn và đặt các tệp `.rc`
của bạn vào đó:

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- Các tệp phải có đuôi mở rộng là `.rc`.
- Miễn là mô-đun được bật, tất cả các tệp `.rc` trong thư mục `initrc/` sẽ được
  bao gồm (không cần quyền thực thi).
- Các tệp được xử lý theo **thứ tự bảng chữ cái của tên tệp** trong thư mục và
  các mô-đun được xử lý theo **thứ tự bảng chữ cái của ID mô-đun**.

<!-- /tip -->

#### Tệp initrc chung

Ngoài các tệp RC ở cấp mô-đun, bạn có thể đặt các tệp `.rc` trong thư mục toàn
cầu:

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

Các tệp initrc chung yêu cầu quyền thực thi

Khác với thư mục `initrc/` của mô-đun, các tệp trong `/data/adb/initrc.d/`
**phải có quyền thực thi** để được bao gồm. Các tệp `.rc` không thực thi được sẽ
bị bỏ qua một cách âm thầm.

<!-- /warning -->

Các tệp `initrc.d/` chung được xử lý trước bất kỳ tệp RC mô-đun nào.

#### Ví dụ

Dưới đây là ví dụ về tệp `.rc` đăng ký một dịch vụ Android tùy chỉnh:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Nếu tệp này được đặt tại `/data/adb/modules/mymodule/initrc/myservice.rc`, nó sẽ
đăng ký một dịch vụ có tên là `myservice` khi khởi động và bắt đầu nó khi đạt
đến `sys.boot_completed=1`.

#### Làm mới thủ công

Bạn có thể kích hoạt thủ công việc tạo lại `modules.rc` bằng lệnh sau (các thay
đổi sẽ có hiệu lực trong lần khởi động tiếp theo):

```sh
ksud initrc refresh
```

<!-- tip -->

- Việc chèn initrc xảy ra rất sớm trong quá trình khởi động (khi init đọc
  init.rc), **trước** post-fs-data và bất kỳ tập lệnh mô-đun nào được thực thi.
- Nội dung RC được chèn được init coi là một phần của init.rc gốc, hỗ trợ tất cả
  cú pháp ngôn ngữ Android Init (định nghĩa dịch vụ, trình kích hoạt, cài đặt
  thuộc tính, v.v.).
- Chèn initrc **không khả dụng** trong **chế độ late-load**, vì các móc gọi hệ
  thống không được cài đặt trong chế độ đó.
- Có thể tắt chèn RC mô-đun bằng cách truyền tham số `--no-custom-rc` khi vá
  hình ảnh bằng ksud.

<!-- /tip -->

### preinit {#preinit}

Một module có thể thực hiện một vài hành động **trước khi chính sách SELinux
được nạp và trước khi init.rc được phân tích**, ví dụ để nạp module kernel, chạy
chương trình tĩnh hoặc ghi vào procfs/sysfs. Hãy đặt chúng trong thư mục
`preinit/` được mô tả bởi `preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud sao chép toàn bộ thư mục `preinit/` của mỗi module đang bật vào phân vùng
`/metadata`. Ở lần khởi động tiếp theo, một trình chạy nhúng trong module kernel
của KernelSU sẽ thực thi các hành động khi init giai đoạn đầu bàn giao cho
`/system/bin/init selinux_setup`. Tại thời điểm này, `/metadata`, `/system` và
`/vendor` đã được mount và `/proc`, `/sys` và `/dev` đã sẵn sàng, nhưng chưa có
chính sách, chưa có dịch vụ thuộc tính và chưa có ueventd. Các module được xử lý
theo thứ tự bảng chữ cái của ID module.

#### preinit.conf

Mỗi dòng một hành động. Các dòng bắt đầu bằng `#` và dòng trống bị bỏ qua. Các
đối số được phân tách bằng dấu cách; dùng dấu nháy kép để giữ dấu cách trong một
đối số và `\"` / `\\` cho dấu nháy hoặc dấu gạch chéo ngược nguyên văn. Biến
**không** được mở rộng. Đường dẫn tương đối được tính tương đối với thư mục
preinit của module. Mỗi dòng tối đa 4 KB và tệp tối đa 64 KB.

| Hành động | Cú pháp                           | Ý nghĩa                                                                                                                                                                                                                                                                                                      |
| --------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `insmod`  | `insmod <ko> [params...]`         | Nạp một module kernel. Các ký hiệu chưa được định nghĩa sẽ được tìm trong kallsyms của kernel và được liên kết trước `init_module`, vì vậy module có thể sử dụng các ký hiệu không được xuất; module không cần liên kết như vậy sẽ được nạp bằng `finit_module`. Các tham số được nối với nhau bằng dấu cách |
| `exec`    | `exec [-t <ms>] <prog> [args...]` | Chạy một chương trình và chờ nó. Trạng thái thoát khác 0 được coi là thất bại. Chương trình bị buộc dừng sau 5000 ms theo mặc định                                                                                                                                                                           |
| `write`   | `write <path> <content>`          | Ghi `content` vào một tệp đã tồn tại, không thêm ký tự xuống dòng ở cuối. Dành cho procfs/sysfs                                                                                                                                                                                                              |

Thêm `?` vào một hành động để bỏ qua lỗi của nó. Bất kỳ hành động nào khác bị
lỗi sẽ dừng phần còn lại của **chính** module đó; module tiếp theo vẫn chạy.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Các chương trình được `exec` khởi chạy sẽ chạy dưới quyền root với đầy đủ
capabilities và không bị giới hạn SELinux. Thư mục làm việc của chúng là thư mục
preinit của module, stdin là `/dev/null` và stdout/stderr được chuyển tiếp vào
log kernel từng dòng một với tiền tố `ksu_preinit[<MODID>]:`. Môi trường chỉ
chứa `KSU=true`, `KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` và
`PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

GIỚI HẠN

- Không có shell: chỉ các chương trình **liên kết tĩnh** hoạt động được, và
  `/apex` chưa được mount.
- `/dev` chỉ chứa các node do init giai đoạn đầu tạo ra; ueventd chưa chạy.
- Trình nạp firmware không có phương án dự phòng trong không gian người dùng,
  firmware phải có thể nạp trực tiếp từ `/vendor/firmware` và các đường dẫn
  tương tự.
- Không thể đọc hay đặt thuộc tính.
- Chỉ các module vendor của giai đoạn đầu được nạp. Tệp `.ko` phụ thuộc vào ký
  hiệu từ vendor_dlkm (được nạp ở giai đoạn hai) sẽ không nạp được.
- Không có gì được phép tiếp tục chạy: mọi tiến trình còn sót lại khi preinit
  kết thúc đều bị buộc dừng. Toàn bộ giai đoạn preinit bị giới hạn trong 30
  giây.
- Các thay đổi có hiệu lực ở **lần khởi động tiếp theo**; hot install không chạy
  preinit.
- Thư mục và `preinit.conf` (cùng các tệp `.ko` / chương trình được dùng) phải
  thuộc sở hữu của root và không cho nhóm hoặc người khác ghi. ksud sẽ lo việc
  này khi sao chép.
- ksud giữ nguyên các bit quyền của từng tệp (trừ quyền ghi của nhóm/người
  khác). Trình cài đặt đặt tệp module thành `0644`, vì vậy các chương trình chạy
  bằng `exec` cần dùng `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` trong
  `customize.sh`.

<!-- /warning -->

#### Dung lượng trên /metadata

`/metadata` có dung lượng nhỏ (thường khoảng 10 MB) và còn chứa khóa mã hóa cùng
trạng thái OTA. Vì vậy, ksud luôn giữ ít nhất 8 MB trống và dùng tối đa 4 MB cho
preinit. Các module được sao chép theo thứ tự bảng chữ cái của ID module; module
không vừa sẽ bị bỏ qua hoàn toàn và trình cài đặt sẽ in cảnh báo. Kiểm tra kết
quả bằng:

```sh
ksud module preinit status
```

#### Bảo vệ chống vòng lặp khởi động

Trước khi chạy bất kỳ hành động nào, trình chạy tăng bộ đếm khởi động, và ksud
xóa bộ đếm này khi quá trình khởi động hoàn tất. Sau 3 lần khởi động liên tiếp
không hoàn tất, preinit sẽ bị bỏ qua và tiếp tục bị tắt cho đến khi nội dung
preinit của một module thay đổi hoặc bạn chạy:

```sh
ksud module preinit reset
```

preinit cũng không chạy ở chế độ sạc, và chế độ an toàn tắt tất cả module, điều
này sẽ xóa nội dung preinit của chúng cho lần khởi động tiếp theo. Để tự thoát
khỏi vòng lặp khởi động, hãy xóa `/metadata/vold/ksu/preinit` (hoặc
`/metadata/watchdog/ksu/preinit`, `/metadata/ksu/preinit`, tùy cái nào tồn tại)
từ recovery, hoặc dùng `fastboot boot` với ảnh gốc rồi xóa nó ở đó.

<!-- tip -->

- preinit **không khả dụng** trong **chế độ late-load** và trên các thiết bị
  không sử dụng init hai giai đoạn (thiết bị khởi chạy với system-as-root trước
  Android 10).
- Khi kernel đang chạy không chạy preinit (chế độ late-load, `preinit=0` hoặc
  kernel được biên dịch không có tính năng này), ksud không sao chép gì vào
  `/metadata` và `ksud module preinit status` báo cáo các module là
  `unsupported`.
- Có thể tắt hoàn toàn preinit bằng tham số `preinit=0` của module kernel
  KernelSU, tham số mà `ksud boot-patch` / `boot-patch-v2` đặt khi dùng
  `--no-preinit`.
- Bất kỳ ai có thể ghi vào `/metadata` đều có thể chạy mã sớm như vậy. Chỉ cài
  đặt các module bạn tin tưởng.

<!-- /tip -->

## Trình cài đặt mô-đun

Trình cài đặt mô-đun KernelSU là mô-đun KernelSU được đóng gói trong tệp zip có
thể được flash trong APP KernelSU manager. Trình cài đặt mô-đun KernelSU đơn
giản chỉ là mô-đun KernelSU được đóng gói dưới dạng tệp zip.

```txt
module.zip
│
├── customize.sh                       <--- (Tùy chọn, biết thêm chi tiết sau)
│                                           Tập lệnh này sẽ có nguồn gốc từ update-binary
├── ...
├── ...  /* Các tập tin còn lại của mô-đun */
│
```

<!-- warning -->

Mô-đun KernelSU KHÔNG được hỗ trợ để cài đặt trong khôi phục tùy chỉnh!!

<!-- /warning -->

### Tùy chỉnh

Nếu bạn cần tùy chỉnh quá trình cài đặt mô-đun, bạn có thể tùy ý tạo một tập
lệnh trong trình cài đặt có tên `customize.sh`. Tập lệnh này sẽ được _sourced_
(không được thực thi!) bởi tập lệnh cài đặt mô-đun sau khi tất cả các tệp được
trích xuất và các quyền mặc định cũng như văn bản thứ hai được áp dụng. Điều này
rất hữu ích nếu mô-đun của bạn yêu cầu thiết lập bổ sung dựa trên ABI của thiết
bị hoặc bạn cần đặt các quyền/văn bản thứ hai đặc biệt cho một số tệp mô-đun của
mình.

Nếu bạn muốn kiểm soát và tùy chỉnh hoàn toàn quá trình cài đặt, hãy khai báo
`SKIPUNZIP=1` trong `customize.sh` để bỏ qua tất cả các bước cài đặt mặc định.
Bằng cách đó, `customize.sh` của bạn sẽ chịu trách nhiệm cài đặt mọi thứ.

Tập lệnh `customize.sh` chạy trong shell `ash` BusyBox của KernelSU với "Chế độ
độc lập" được bật. Có sẵn các biến và hàm sau:

#### Biến

- `KSU` (bool): biến để đánh dấu script đang chạy trong môi trường KernelSU, và
  giá trị của biến này sẽ luôn đúng. Bạn có thể sử dụng nó để phân biệt giữa
  KernelSU và Magisk.
- `BAKASU` (bool): biến dùng để đánh dấu rằng script đang chạy trong môi trường
  BakaSU, và giá trị của biến này luôn là true.
- `KSU_VER` (chuỗi): chuỗi phiên bản của KernelSU được cài đặt hiện tại (ví dụ:
  `v0.4.0`)
- `KSU_VER_CODE` (int): mã phiên bản của KernelSU được cài đặt hiện tại trong
  không gian người dùng (ví dụ: `10672`)
- `KSU_KERNEL_VER_CODE` (int): mã phiên bản của KernelSU được cài đặt hiện tại
  trong không gian kernel (ví dụ: `10672`)
- `BOOTMODE` (bool): luôn là `true` trong KernelSU
- `MODPATH` (đường dẫn): đường dẫn nơi các tập tin mô-đun của bạn sẽ được cài
  đặt
- `TMPDIR` (đường dẫn): nơi bạn có thể lưu trữ tạm thời các tập tin
- `ZIPFILE` (đường dẫn): zip cài đặt mô-đun của bạn
- `ARCH` (chuỗi): kiến trúc CPU của thiết bị. Giá trị là `arm`, `arm64`, `x86`,
  `x64` hoặc `riscv64`
- `IS64BIT` (bool): `true` nếu `$ARCH` là `arm64`, `x64` hoặc `riscv64`
- `API` (int): cấp độ API (phiên bản Android) của thiết bị (ví dụ: `23` cho
  Android 6.0)
- `KSU_UAPI_VER` (int): phiên bản UAPI của không gian người dùng KernelSU (ksud)
  (ví dụ: `2`). Phiên bản này được tăng lên khi có thay đổi phá vỡ tương thích
  trong driver kernel, và có thể được module sử dụng để kiểm tra tính tương
  thích.
- `KSU_RUNTIME_MODE` (string): chế độ chạy hiện tại của KernelSU. Các giá trị có
  thể là `built-in` (chế độ GKI, được biên dịch vào kernel), `lkm` (được tải
  dưới dạng mô-đun kernel khi khởi động), hoặc `late-load` (được tải dưới dạng
  mô-đun kernel sau khi khởi động).
- `KSU_LATE_LOAD` (int?): nếu KernelSU được tải muộn sau khi khởi động, biến này
  được đặt thành `1`; nếu không, biến này không được đặt.
- `KSU_HAS_HOT_INSTALL` (bool): `true` nếu trình cài đặt hỗ trợ [hot
  install](#hot-install).

<!-- warning -->

Trong KernelSU, MAGISK_VER_CODE luôn là 25200 và MAGISK_VER luôn là v25.2. Vui
lòng không sử dụng hai biến này để xác định xem nó có chạy trên KernelSU hay
không.

<!-- /warning -->

#### Hàm

```txt
ui_print <msg>
    in <msg> ra console
    Tránh sử dụng 'echo' vì nó sẽ không hiển thị trong console của recovery tùy chỉnh

abort <msg>
    in thông báo lỗi <msg> ra bàn điều khiển và chấm dứt cài đặt
    Tránh sử dụng 'exit' vì nó sẽ bỏ qua các bước dọn dẹp chấm dứt

set_perm <target> <owner> <group> <permission> [context]
    nếu [context] không được đặt, mặc định là "u:object_r:system_file:s0"
    chức năng này là một shorthand cho các lệnh sau:
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    nếu [context] không được đặt, mặc định là "u:object_r:system_file:s0"
    đối với tất cả các tệp trong <directory>, nó sẽ gọi:
       bối cảnh cấp phép tệp của nhóm chủ sở hữu tệp set_perm
    đối với tất cả các thư mục trong <directory> (bao gồm cả chính nó), nó sẽ gọi:
       set_perm bối cảnh phân quyền của nhóm chủ sở hữu thư mục
```

### Hot install {#hot-install}

Theo mặc định, module mới được cài đặt hoặc cập nhật sẽ được đưa vào khu vực chờ
(staged) tại `/data/adb/modules_update` và chỉ có hiệu lực sau khi khởi động
lại. Nếu module của bạn không phụ thuộc vào bất kỳ thứ gì chỉ xảy ra lúc khởi
động, `customize.sh` có thể yêu cầu KernelSU áp dụng nó ngay lập tức:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

Yêu cầu này được đánh giá tại thời điểm cài đặt, vì vậy module tự quyết định xem
có cần khởi động lại hay không, chẳng hạn bằng cách chỉ yêu cầu hot install khi
phiên bản mới không thay đổi các tệp `system` của nó.

Sau khi trình cài đặt (bao gồm `customize.sh` và `metainstall.sh` của
metamodule) hoàn tất thành công, KernelSU sẽ:

1. Thay thế `/data/adb/modules/<id>` bằng phiên bản mới. Thư mục cũ được chuyển
   sang một bên và chỉ bị xóa ở lần khởi động tiếp theo, nhờ đó các tiến trình
   và mount vẫn đang dùng phiên bản cũ tiếp tục hoạt động cho đến lúc đó.
2. Nạp `sepolicy.rule` của module. Các quy tắc chỉ được thêm vào, vì vậy những
   quy tắc bị phiên bản mới loại bỏ vẫn có hiệu lực cho đến lần khởi động lại
   tiếp theo.
3. Chạy `MODULE_HOT_RUN_SCRIPT`, một đường dẫn tương đối so với thư mục module,
   theo cùng cách như script khởi động: trong namespace mount toàn cục, với thư
   mục của script làm thư mục làm việc. Đầu ra của nó được hiển thị trong trình
   cài đặt, stdin là `/dev/null` và `SIGPIPE` bị bỏ qua, nên các tiến trình chạy
   nền không bị buộc dừng khi trình cài đặt đóng lại. Trình cài đặt chờ tối đa
   30 giây cho nó; hãy khởi chạy các dịch vụ chạy lâu ở chế độ nền. Nếu script
   không tồn tại, nó sẽ bị bỏ qua.
4. Không để lại cờ `update`, nên trình quản lý không yêu cầu khởi động lại.

Module vẫn được giữ ở trạng thái hot install ngay cả khi việc nạp
`sepolicy.rule` thất bại hoặc script thất bại hay hết thời gian; hãy kiểm tra
đầu ra của trình cài đặt.

Giống như mọi lần cài đặt, thao tác này bật module ngay cả khi phiên bản trước
đã bị tắt.

Có hiệu lực ngay lập tức: bản thân các tệp của module, WebUI, `action.sh` và
thông tin trong `module.prop`.

Chỉ được áp dụng ở lần khởi động tiếp theo: các tệp trong `system` và các thư
mục phân vùng khác (do metamodule mount), `system.prop`, `initrc`, `preinit`, và
các giai đoạn `post-fs-data.sh`, `post-mount.sh`, `service.sh` và
`boot-completed.sh`. Chúng **không** chạy trong lúc hot install, nhưng vẫn chạy
ở mọi lần khởi động như bình thường. Nếu cần hiệu lực của chúng ngay bây giờ,
hãy thực hiện trong `MODULE_HOT_RUN_SCRIPT`, ví dụ bằng cách khởi chạy dịch vụ
của bạn hoặc gọi `resetprop`.

Phiên bản cũ không được tự động dừng, và `uninstall.sh` không được chạy khi cập
nhật. Nếu module của bạn chạy một daemon, `MODULE_HOT_RUN_SCRIPT` nên dừng phiên
bản cũ trước khi khởi chạy phiên bản mới.

KernelSU sẽ quay lại việc áp dụng module ở lần khởi động lại tiếp theo và in ra
lý do khi:

- Module đang được cài đặt là metamodule.
- Thiết bị đang ở chế độ an toàn.
- `MODULE_HOT_RUN_SCRIPT` không phải là đường dẫn tương đối đến một tệp bên
  trong module (các liên kết tượng trưng trỏ ra ngoài module bị từ chối).
- Không thể thay thế thư mục module.

## Tập lệnh khởi động

Trong KernelSU, tập lệnh được chia thành hai loại dựa trên chế độ chạy của
chúng: chế độ post-fs-data và chế độ dịch vụ late_start:

- chế độ post-fs-data
  - Giai đoạn này là BLOCKING. Quá trình khởi động bị tạm dừng trước khi thực
    thi xong hoặc đã trôi qua 10 giây.
  - Các tập lệnh chạy trước khi bất kỳ mô-đun nào được gắn kết. Điều này cho
    phép nhà phát triển mô-đun tự động điều chỉnh các mô-đun của họ trước khi nó
    được gắn kết.
  - Giai đoạn này xảy ra trước khi Zygote được khởi động, điều này gần như có ý
    nghĩa đối với mọi thứ trong Android
  - **CẢNH BÁO:** sử dụng `setprop` sẽ làm quá trình khởi động bị nghẽn! Thay
    vào đó, vui lòng sử dụng `resetprop -n <prop_name> <prop_value>`.
  - **Chỉ chạy tập lệnh ở chế độ này nếu cần thiết.**
- chế độ dịch vụ late_start
  - Giai đoạn này là NON-BLOCKING. Tập lệnh của bạn chạy song song với phần còn
    lại của quá trình khởi động.
  - **Đây là giai đoạn được khuyến nghị để chạy hầu hết các tập lệnh.**

Trong KernelSU, tập lệnh khởi động được chia thành hai loại dựa trên vị trí lưu
trữ của chúng: tập lệnh chung và tập lệnh mô-đun:

- Kịch Bản Chung
  - Được đặt trong `/data/adb/post-fs-data.d`, `/data/adb/service.d`,
    `/data/adb/post-mount.d` hoặc `/data/adb/boot- đã hoàn thành.d`
  - Chỉ được thực thi nếu tập lệnh được đặt là có thể thực thi được
    (`chmod +x script.sh`)
  - Các tập lệnh trong `post-fs-data.d` chạy ở chế độ post-fs-data và các tập
    lệnh trong `service.d` chạy ở chế độ dịch vụ late_start.
  - Các mô-đun **KHÔNG** thêm các tập lệnh chung trong quá trình cài đặt
- Tập Lệnh Mô-đun
  - Được đặt trong thư mục riêng của mô-đun
  - Chỉ thực hiện nếu mô-đun được kích hoạt
  - `post-fs-data.sh` chạy ở chế độ post-fs-data, `service.sh` chạy ở chế độ
    dịch vụ late_start, `boot-completed.sh` chạy khi khởi động xong,
    `post-mount.sh` chạy trên overlayfs được gắn kết.

Tất cả các tập lệnh khởi động sẽ chạy trong shell `ash` BusyBox của KernelSU với
"Standalone Mode" được bật.

### Giải thích quy trình script khởi động

Dưới đây là quy trình khởi động liên quan của Android (một số phần được lược
bỏ), bao gồm hoạt động của KernelSU (đánh dấu bằng dấu sao ở đầu dòng), giúp bạn
hiểu rõ hơn mục đích của các script module này:

```txt
0. Bootloader (màn hình không hiển thị gì)
nạp boot.img đã vá
nạp kernel:
    - Chế độ GKI: kernel GKI tích hợp sẵn KernelSU
    - Chế độ LKM: kernel gốc
...

1. kernel thực thi init (hiển thị logo OEM):
    - Chế độ GKI: init gốc
    - Chế độ LKM: exec ksuinit, insmod kernelsu.ko, exec init gốc
mount /dev, /dev/pts, /proc, /sys, v.v.
  *preinit: trước khi nạp chính sách SELinux, kernel chạy preinit.conf của các module
property-init -&gt; đọc thuộc tính mặc định
đọc init.rc
  *chèn initrc: hook kernel nối thêm RC lõi của KernelSU và modules.rc của module vào init.rc
...
early-init -&gt; init -&gt; late_init
early-fs
   start vold
fs
  mount /vendor, /system, /persist, v.v.
post-fs-data
  *kiểm tra chế độ an toàn
  *thực thi các script chung trong post-fs-data.d/
  *nạp sepolicy.rule
  *thực thi post-fs-data.sh của metamodule (nếu có)
  *thực thi script post-fs-data.sh của module
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pre)nạp system.prop (giống resetprop -n)
  *thực thi metamount.sh của metamodule (mount tất cả module)
  *thực thi các script chung trong post-mount.d/
  *thực thi post-mount.sh của metamodule (nếu có)
  *thực thi script post-mount.sh của module
zygote-start
load_all_props_action
  *thực thi resetprop (đặt thuộc tính thực tế cho resetprop với tùy chọn -n)
... -&gt; boot
  class_start core
    start-service logd, console, vold, v.v.
  class_start main
    start-service adb, netd (iptables), zygote, v.v.

2. kernel2user init (hiển thị hoạt ảnh ROM, bắt đầu bởi dịch vụ bootanim)
*thực thi các script chung trong service.d/
*thực thi service.sh của metamodule (nếu có)
*thực thi script service.sh của module
*đặt thuộc tính cho resetprop không có tùy chọn -p
  **(Zygisk) hook zygote (khởi chạy zygiskd)
  **(Zygisk) mount zygisksu/module.prop
khởi chạy ứng dụng hệ thống (tự động khởi chạy)
...
khởi động hoàn tất (phát sự kiện ACTION_BOOT_COMPLETED)
*thực thi các script chung trong boot-completed.d/
*thực thi boot-completed.sh của metamodule (nếu có)
*thực thi script boot-completed.sh của module

3. Người dùng có thể thao tác (màn hình khóa)
nhập mật khẩu để giải mã /data/data
*đặt thuộc tính thực tế cho resetprop với tùy chọn -p
khởi chạy ứng dụng người dùng (tự động khởi chạy)
```

Nếu bạn quan tâm đến Android Init Language, nên đọc [tài
liệu](https://android.googlesource.com/platform/system/core/+/master/init/README.md)
của nó.

## Chế độ late-load {#soft-reboot}

Ngoài quy trình khởi động tiêu chuẩn được mô tả ở trên, KernelSU hỗ trợ **chế độ
late-load** cho các tình huống LKM (Loadable Kernel Module). Trong chế độ này,
mô-đun kernel KernelSU được tải **sau khi hệ thống đã khởi động hoàn toàn**,
thay vì trong quá trình init.

```txt
ksud soft-reboot:
  1. Đặt lại sys.boot_completed thành 0
  2. Chạy giai đoạn emulated-soft-reboot (chặn, tối đa 5 giây)
  3. Dừng các dịch vụ không gian người dùng Android (stop) và chờ chúng thoát
  4. Chạy giai đoạn post-fs-data (cập nhật/xóa module, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Khởi chạy các dịch vụ không gian người dùng Android (start)
  6. Chạy giai đoạn service (không chặn)
  7. Chờ sys.boot_completed và chạy giai đoạn boot-completed (không chặn)
```

Bởi vì init không được khởi động lại, `preinit` và việc chèn `initrc` không chạy
lại trong lúc khởi động lại mềm (các thay đổi đối với chúng có hiệu lực ở lần
khởi động lại đầy đủ tiếp theo), và các câu lệnh `sepolicy.rule` đã nạp trước đó
vẫn có hiệu lực trong kernel trong khi các quy tắc mới được thêm vào.

### Khi nào late-load xảy ra?

Late-load được kích hoạt bằng cách chạy lệnh `ksud late-load`. Lệnh này:

Vì hệ thống đã chạy hoàn toàn, một số cơ chế thời gian khởi động không khả dụng
hoặc không cần thiết.

## Chế độ late-load {#late-load-mode}

Ngoài quy trình khởi động tiêu chuẩn được mô tả ở trên, KernelSU còn hỗ trợ
**chế độ late-load** cho các tình huống LKM (Loadable Kernel Module). Ở chế độ
này, module kernel của KernelSU được nạp **sau khi hệ thống đã khởi động hoàn
tất**, thay vì nạp trong quá trình init.

### Khi nào late-load xảy ra?

Late-load được kích hoạt bằng cách chạy lệnh `ksud late-load`. Lệnh này:

1. Phát hiện phiên bản KMI hiện tại và nạp `kernelsu.ko` tương ứng từ các tài
   nguyên nhúng.
2. Thực hiện khởi tạo module (quy tắc SELinux, danh sách cho phép, tính năng,
   v.v.) mà thông thường sẽ diễn ra trong lúc khởi động.

Vì hệ thống đã chạy hoàn toàn, một số cơ chế lúc khởi động không khả dụng hoặc
không cần thiết.

### Khác biệt so với khởi động tiêu chuẩn

| Hành vi                                            | Khởi động tiêu chuẩn |            Chế độ late-load             |
| -------------------------------------------------- | :------------------: | :-------------------------------------: |
| Module kernel được init nạp (PID 1)                |          Có          |   Không (được nạp sau khi khởi động)    |
| Chèn initrc (các tệp `.rc` của module vào init.rc) |          Có          |             Không khả dụng              |
| preinit (`preinit/preinit.conf` của module)        |          Có          |             Không khả dụng              |
| Hook kprobe cho ksud (execve/read/fstat/input)     |          Có          |                Bị bỏ qua                |
| Phát hiện chế độ an toàn (phím âm lượng)           |          Có          |               Luôn bị tắt               |
| Ghi log khởi động (logcat/dmesg)                   |          Có          |                Bị bỏ qua                |
| Kiểm tra tương thích cùng tồn tại với Magisk       |          Có          |                Bị bỏ qua                |
| Sự kiện `post-fs-data` được báo cáo cho kernel     |          Có          |                Bị bỏ qua                |
| Sự kiện `boot-completed` được báo cáo cho kernel   |          Có          |    Được đặt trực tiếp trong lúc init    |
| Script `post-fs-data.sh` / `post-fs-data.d/`       |          Có          | Được thay thế bởi giai đoạn `late-load` |
| Nạp `system.prop`                                  |          Có          |                   Có                    |
| Mount OverlayFS (metamodule)                       |          Có          |                   Có                    |
| Script `post-mount.sh` / `post-mount.d/`           |          Có          |                   Có                    |
| Script `service.sh` / `service.d/`                 |          Có          |                   Có                    |
| Script `boot-completed.sh` / `boot-completed.d/`   |          Có          |                   Có                    |
| Biến môi trường `KSU_LATE_LOAD`                    |    Không được đặt    |           Được đặt thành `1`            |
| Cờ thông tin kernel `0x4`                          |    Không được đặt    |                Được đặt                 |

### Thứ tự thực thi script

Ở chế độ late-load, thứ tự thực thi script là:

```txt
ksud late-load:
  1. Nạp kernelsu.ko (nếu chưa được nạp)
  2. Giải nén binary, xử lý cập nhật module, nạp quy tắc SELinux, khởi tạo tính năng
  3. Thực thi late-load.d/ và script late-load của module (chặn)
  4. Nạp system.prop (resetprop -n)
  5. Thực thi script mount của metamodule (OverlayFS)
  6. Thực thi post-mount.d/ và post-mount.sh của module (chặn)
  7. Thực thi service.d/ và service.sh của module (không chặn)
  8. Thực thi boot-completed.d/ và boot-completed.sh của module (không chặn)
```

### Script dành riêng cho late-load

Module có thể cung cấp script `late-load.sh` **chỉ** chạy trong chế độ
late-load, như một sự thay thế cho `post-fs-data.sh`. Script này chạy trước khi
mount OverlayFS, tương tự `post-fs-data.sh` trong quy trình tiêu chuẩn.

Ngoài ra, các script chung có thể được đặt trong `/data/adb/late-load.d/` để
chạy trong giai đoạn này.

### Phát hiện chế độ late-load trong script

Module có thể phát hiện chế độ late-load bằng cách kiểm tra biến môi trường
`KSU_LATE_LOAD`:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

Điều này cho phép module điều chỉnh hành vi cho phù hợp, ví dụ bỏ qua các thao
tác chỉ cần thiết trong giai đoạn khởi động sớm.
