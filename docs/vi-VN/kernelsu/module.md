---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Guide to developing KernelSU modules, including module layout, module.prop, the customize.sh installer, boot scripts, soft reboot, and late-load mode.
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

DIFFERENCE WITH KERNELSU

You can use the environment variable `BAKASU` to determine if a script is
running in BakaSU. If running in BakaSU, this value will be set to `true`.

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

A module can run a few actions **before the SELinux policy is loaded and before
init.rc is parsed**, for example to load a kernel module, run a static program
or write procfs/sysfs. Put them in a `preinit/` directory described by
`preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud copies the whole `preinit/` directory of every enabled module to the
`/metadata` partition. On the next boot a runner embedded in the KernelSU kernel
module executes the actions when first stage init hands over to
`/system/bin/init selinux_setup`. At this point `/metadata`, `/system` and
`/vendor` are mounted and `/proc`, `/sys` and `/dev` are available, but there is
no policy, no property service and no ueventd yet. Modules are processed in
alphabetical order of module ID.

#### preinit.conf

One action per line. Lines starting with `#` and empty lines are ignored.
Arguments are separated by blanks; use double quotes to keep blanks in an
argument and `\"` / `\\` for a literal quote or backslash. Variables are **not**
expanded. Relative paths are relative to the module's preinit directory. Lines
are at most 4 KB and the file at most 64 KB.

| Action   | Syntax                            | Meaning                                                                                                                                                                                                                                                         |
| -------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | Load a kernel module. Undefined symbols are looked up in the kernel's kallsyms and bound before `init_module`, so the module may use non-exported symbols; a module that needs no such binding is loaded with `finit_module`. Parameters are joined with spaces |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Run a program and wait for it. A non-zero exit status is a failure. It is killed after 5000 ms by default                                                                                                                                                       |
| `write`  | `write <path> <content>`          | Write `content` to an existing file, without a trailing newline. Meant for procfs/sysfs                                                                                                                                                                         |

Append `?` to an action to ignore its failure. Any other failing action stops
the rest of **this** module; the next module still runs.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Programs started by `exec` run as root with full capabilities and no SELinux
restriction. Their working directory is the module's preinit directory, stdin is
`/dev/null` and stdout/stderr are forwarded to the kernel log line by line with
a `ksu_preinit[<MODID>]:` prefix. The environment contains only `KSU=true`,
`KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` and `PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

LIMITATIONS

- There is no shell: only **statically linked** programs work, `/apex` is not
  mounted yet.
- `/dev` only contains the nodes created by first stage init; ueventd is not
  running.
- The firmware loader has no userspace fallback, firmware must be loadable
  directly from `/vendor/firmware` and similar paths.
- Properties can neither be read nor set.
- Only the vendor modules of first stage are loaded. A `.ko` that depends on
  symbols from vendor_dlkm (loaded in second stage) fails to load.
- Nothing may keep running: all processes left over when preinit ends are
  killed. The whole preinit stage is limited to 30 seconds.
- Changes take effect on the **next boot**; a hot install does not run preinit.
- The directory and `preinit.conf` (and the `.ko` / program files used) must be
  owned by root and not writable by group or others. ksud takes care of this
  when copying.
- ksud keeps the permission bits of each file (minus group/other write). The
  installer sets module files to `0644`, so programs run by `exec` need
  `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` in `customize.sh`.

<!-- /warning -->

#### Space on /metadata

`/metadata` is small (often around 10 MB) and also holds encryption keys and OTA
state. ksud therefore keeps at least 8 MB free and uses at most 4 MB for
preinit. Modules are copied in alphabetical order of module ID; a module that
does not fit is skipped entirely, and the installer prints a warning. Check the
result with:

```sh
ksud module preinit status
```

#### Bootloop protection

Before running any action the runner increments a boot counter, which ksud
clears when boot completes. After 3 boots in a row that did not complete,
preinit is skipped and stays disabled until the preinit content of a module
changes or you run:

```sh
ksud module preinit reset
```

preinit is also not run in charger mode, and safe mode disables all modules,
which removes their preinit content for the next boot. To get out of a bootloop
by hand, delete `/metadata/vold/ksu/preinit` (or
`/metadata/watchdog/ksu/preinit`, `/metadata/ksu/preinit`, whichever exists)
from recovery, or `fastboot boot` the stock image and delete it there.

<!-- tip -->

- preinit is **not available** in **late-load mode** and on devices that do not
  use a two stage init (devices launched with system-as-root before Android 10).
- When the running kernel does not run preinit (late-load mode, `preinit=0`, or
  a kernel built without it), ksud copies nothing to `/metadata` and
  `ksud module preinit status` reports the modules as `unsupported`.
- preinit can be disabled entirely with the `preinit=0` parameter of the
  KernelSU kernel module, which `ksud boot-patch` / `boot-patch-v2` set with
  `--no-preinit`.
- Anyone who can write to `/metadata` can run code this early. Only install
  modules you trust.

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
- `BAKASU` (bool): a variable to mark that the script is running in the BakaSU
  environment, and the value of this variable will always be true.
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
- `KSU_HAS_HOT_INSTALL` (bool): `true` if the installer supports [hot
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

By default, a newly installed or updated module is staged in
`/data/adb/modules_update` and only takes effect after a reboot. If your module
does not depend on anything that only happens at boot, `customize.sh` can ask
KernelSU to apply it right away:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

The request is evaluated at install time, so the module decides whether a reboot
is needed, for example by only requesting a hot install when the new version
does not change its `system` files.

Once the installer (including `customize.sh` and a metamodule's
`metainstall.sh`) finishes successfully, KernelSU:

1. Replaces `/data/adb/modules/<id>` with the new version. The old directory is
   moved aside and only deleted on the next boot, so processes and mounts still
   using the old version keep working until then.
2. Loads the module's `sepolicy.rule`. Rules are only ever added, so rules
   dropped by the new version stay active until the next reboot.
3. Runs `MODULE_HOT_RUN_SCRIPT`, a path relative to the module directory, the
   same way as boot scripts: in the global mount namespace, with the script's
   directory as the working directory. Its output is shown in the installer,
   stdin is `/dev/null` and `SIGPIPE` is ignored, so background processes are
   not killed when the installer goes away. The installer waits up to 30 seconds
   for it; start long-running services in the background. If the script does not
   exist it is skipped.
4. Leaves no `update` flag behind, so the manager does not ask for a reboot.

The module stays hot installed even if loading `sepolicy.rule` fails or the
script fails or times out; check the installer output.

Like any install, this enables the module even if the previous version was
disabled.

Effective immediately: the module files themselves, WebUI, `action.sh` and the
information in `module.prop`.

Only applied on the next boot: files under `system` and the other partition
directories (mounted by the metamodule), `system.prop`, `initrc`, `preinit`, and
the `post-fs-data.sh`, `post-mount.sh`, `service.sh` and `boot-completed.sh`
stages. They are **not** run during a hot install, but keep running on every
boot as usual. If you need their effect now, do it in `MODULE_HOT_RUN_SCRIPT`,
e.g. by starting your service or calling `resetprop`.

The old version is not stopped for you, and `uninstall.sh` is not run on
updates. If your module runs a daemon, `MODULE_HOT_RUN_SCRIPT` should stop the
old instance before starting the new one.

KernelSU falls back to applying the module on the next reboot, and prints the
reason, when:

- The module being installed is a metamodule.
- The device is in safe mode.
- `MODULE_HOT_RUN_SCRIPT` is not a relative path to a file inside the module
  (symlinks pointing outside the module are rejected).
- The module directory cannot be replaced.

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

### Boot scripts process explanation

The following is the relevant boot process for Android (some parts are omitted),
which includes the operation of KernelSU (with leading asterisks), and can help
you better understand the purpose of these module scripts:

```txt
0. Bootloader (nothing on screen)
load patched boot.img
load kernel:
    - GKI mode: GKI kernel with KernelSU integrated
    - LKM mode: stock kernel
...

1. kernel exec init (OEM logo on screen):
    - GKI mode: stock init
    - LKM mode: exec ksuinit, insmod kernelsu.ko, exec stock init
mount /dev, /dev/pts, /proc, /sys, etc.
  *preinit: before loading SELinux policy, the kernel runs modules' preinit.conf
property-init -> read default props
read init.rc
  *initrc injection: Kernel hook appends KernelSU core RC and module modules.rc to init.rc
...
early-init -> init -> late_init
early-fs
   start vold
fs
  mount /vendor, /system, /persist, etc.
post-fs-data
  *safe mode check
  *execute general scripts in post-fs-data.d/
  *load sepolicy.rule
  *execute metamodule's post-fs-data.sh (if exists)
  *execute module scripts post-fs-data.sh
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pre)load system.prop (same as resetprop -n)
  *execute metamodule's metamount.sh (mounts all modules)
  *execute general scripts in post-mount.d/
  *execute metamodule's post-mount.sh (if exists)
  *execute module scripts post-mount.sh
zygote-start
load_all_props_action
  *execute resetprop (actual set props for resetprop with -n option)
... -> boot
  class_start core
    start-service logd, console, vold, etc.
  class_start main
    start-service adb, netd (iptables), zygote, etc.

2. kernel2user init (ROM animation on screen, start by service bootanim)
*execute general scripts in service.d/
*execute metamodule's service.sh (if exists)
*execute module scripts service.sh
*set props for resetprop without -p option
  **(Zygisk) hook zygote (start zygiskd)
  **(Zygisk) mount zygisksu/module.prop
start system apps (autostart)
...
boot complete (broadcast ACTION_BOOT_COMPLETED event)
*execute general scripts in boot-completed.d/
*execute metamodule's boot-completed.sh (if exists)
*execute module scripts boot-completed.sh

3. User operable (lock screen)
input password to decrypt /data/data
*actual set props for resetprop with -p option
start user apps (autostart)
```

If you're interested in Android Init Language, it's recommended to read its
[documentation](https://android.googlesource.com/platform/system/core/+/master/init/README.md).

## Chế độ late-load {#soft-reboot}

Ngoài quy trình khởi động tiêu chuẩn được mô tả ở trên, KernelSU hỗ trợ **chế độ
late-load** cho các tình huống LKM (Loadable Kernel Module). Trong chế độ này,
mô-đun kernel KernelSU được tải **sau khi hệ thống đã khởi động hoàn toàn**,
thay vì trong quá trình init.

```txt
ksud soft-reboot:
  1. Reset sys.boot_completed to 0
  2. Run emulated-soft-reboot stage (blocking, up to 5s)
  3. Stop Android userspace services (stop) and wait for them to exit
  4. Run post-fs-data stage (module updates/removals, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Start Android userspace services (start)
  6. Run service stage (non-blocking)
  7. Wait for sys.boot_completed and run boot-completed stage (non-blocking)
```

Because init is not restarted, `preinit` and `initrc` injection do not re-run
during a soft reboot (changes to them take effect on the next full reboot), and
previously loaded `sepolicy.rule` statements remain active in the kernel while
new rules are added.

### Khi nào late-load xảy ra?

Late-load được kích hoạt bằng cách chạy lệnh `ksud late-load`. Lệnh này:

Vì hệ thống đã chạy hoàn toàn, một số cơ chế thời gian khởi động không khả dụng
hoặc không cần thiết.

## Late-load mode {#late-load-mode}

In addition to the standard boot flow described above, KernelSU supports a
**late-load mode** for LKM (Loadable Kernel Module) scenarios. In this mode, the
KernelSU kernel module is loaded **after the system has fully booted**, rather
than during the init process.

### When does late-load happen?

Late-load is triggered by running the `ksud late-load` command. This command:

1. Detects the current KMI version and loads the corresponding `kernelsu.ko`
   from embedded assets.
2. Performs module initialization (SELinux rules, allowlist, features, etc.)
   that would normally happen during boot.

Since the system is already fully running, certain boot-time mechanisms are
unavailable or unnecessary.

### Differences from standard boot

| Behavior                                          | Standard boot |        Late-load mode         |
| ------------------------------------------------- | :-----------: | :---------------------------: |
| Kernel module loaded by init (PID 1)              |      Yes      |    No (loaded after boot)     |
| initrc injection (module `.rc` files to init.rc)  |      Yes      |          Unavailable          |
| preinit (module `preinit/preinit.conf`)           |      Yes      |          Unavailable          |
| kprobe hooks for ksud (execve/read/fstat/input)   |      Yes      |            Skipped            |
| Safe mode detection (volume key)                  |      Yes      |        Always disabled        |
| Boot log capture (logcat/dmesg)                   |      Yes      |            Skipped            |
| Magisk coexistence check                          |      Yes      |            Skipped            |
| `post-fs-data` event reported to kernel           |      Yes      |            Skipped            |
| `boot-completed` event reported to kernel         |      Yes      |   Set directly during init    |
| `post-fs-data.sh` / `post-fs-data.d/` scripts     |      Yes      | Replaced by `late-load` stage |
| `system.prop` loading                             |      Yes      |              Yes              |
| OverlayFS mount (metamodule)                      |      Yes      |              Yes              |
| `post-mount.sh` / `post-mount.d/` scripts         |      Yes      |              Yes              |
| `service.sh` / `service.d/` scripts               |      Yes      |              Yes              |
| `boot-completed.sh` / `boot-completed.d/` scripts |      Yes      |              Yes              |
| `KSU_LATE_LOAD` environment variable              |    Not set    |          Set to `1`           |
| Kernel info flag `0x4`                            |    Not set    |              Set              |

### Script execution order

In late-load mode, the script execution order is:

```txt
ksud late-load:
  1. Load kernelsu.ko (if not already loaded)
  2. Extract binaries, handle module updates, load SELinux rules, init features
  3. Execute late-load.d/ and module late-load scripts (blocking)
  4. Load system.prop (resetprop -n)
  5. Execute metamodule mount script (OverlayFS)
  6. Execute post-mount.d/ and module post-mount.sh (blocking)
  7. Execute service.d/ and module service.sh (non-blocking)
  8. Execute boot-completed.d/ and module boot-completed.sh (non-blocking)
```

### Late-load specific scripts

Modules can provide a `late-load.sh` script that runs **only** in late-load
mode, as a replacement for `post-fs-data.sh`. This script runs before OverlayFS
mounting, similar to `post-fs-data.sh` in the standard flow.

Additionally, general scripts can be placed in `/data/adb/late-load.d/` to run
during this stage.

### Detecting late-load mode in scripts

Modules can detect late-load mode by checking the `KSU_LATE_LOAD` environment
variable:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

This allows modules to adjust their behavior accordingly, for example skipping
operations that are only needed during early boot.
