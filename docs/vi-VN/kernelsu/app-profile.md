---
sidebar: { group: KernelSU, order: 5 }
description: App Profile giới hạn uid, gid, nhóm, capabilities và quy tắc SELinux của ứng dụng root, đồng thời kiểm soát việc các module có được gỡ mount cho ứng dụng không phải root hay không.
---

# App Profile

App Profile là một cơ chế do KernelSU cung cấp để tùy chỉnh cấu hình cho nhiều
ứng dụng khác nhau.

Đối với các ứng dụng được cấp quyền root (tức là có thể dùng `su`), App Profile
còn được gọi là Root Profile. Nó cho phép tùy chỉnh `uid`, `gid`, `groups`,
`capabilities` và quy tắc `SELinux` của lệnh `su`, từ đó giới hạn đặc quyền của
người dùng root. Ví dụ, nó có thể chỉ cấp quyền mạng cho ứng dụng tường lửa
trong khi từ chối quyền truy cập tệp, hoặc cấp quyền shell thay vì toàn quyền
root cho các ứng dụng đóng băng: **giữ quyền lực trong khuôn khổ nguyên tắc đặc
quyền tối thiểu.**

Đối với các ứng dụng thông thường không có quyền root, App Profile có thể kiểm
soát cách kernel và hệ thống module đối xử với các ứng dụng này. Chẳng hạn, nó
có thể quyết định xem các thay đổi do module tạo ra có được xử lý hay không.
Kernel và hệ thống module có thể đưa ra quyết định dựa trên cấu hình này, chẳng
hạn như thực hiện các thao tác tương tự "ẩn".

## Root Profile

### UID, GID và nhóm

Hệ thống Linux có hai khái niệm: người dùng và nhóm. Mỗi người dùng có một mã
người dùng (UID), và một người dùng có thể thuộc nhiều nhóm, mỗi nhóm có mã nhóm
(GID) riêng. Các mã này được dùng để nhận diện người dùng trong hệ thống và xác
định tài nguyên hệ thống nào họ có thể truy cập.

Người dùng có UID bằng 0 được gọi là người dùng root, và nhóm có GID bằng 0 được
gọi là nhóm root. Nhóm người dùng root thường có đặc quyền hệ thống cao nhất.

Trong hệ thống Android, mỗi ứng dụng hoạt động như một người dùng riêng (trừ
trường hợp dùng chung UID) với một UID duy nhất. Ví dụ, `0` đại diện cho người
dùng root, `1000` đại diện cho `system`, `2000` đại diện cho shell ADB, và các
UID từ `10000` đến `19999` đại diện cho ứng dụng thông thường.

<!-- info -->

Ở đây, UID được nhắc đến không giống với khái niệm nhiều người dùng hay hồ sơ
công việc (work profile) trong hệ thống Android. Hồ sơ công việc thực chất được
triển khai bằng cách phân vùng dải UID. Ví dụ, 10000-19999 đại diện cho người
dùng chính, còn 110000-119999 đại diện cho hồ sơ công việc. Mỗi ứng dụng thông
thường trong số đó có UID duy nhất của riêng mình.

<!-- /info -->

Mỗi ứng dụng có thể thuộc nhiều nhóm, trong đó GID đại diện cho nhóm chính,
thường trùng với UID. Các nhóm khác được gọi là nhóm bổ sung. Một số quyền được
kiểm soát thông qua nhóm, chẳng hạn như quyền truy cập mạng hoặc quyền truy cập
Bluetooth.

Ví dụ, nếu chúng ta chạy lệnh `id` trong shell ADB, kết quả có thể trông như
sau:

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Ở đây, UID là `2000`, và GID (mã nhóm chính) cũng là `2000`. Ngoài ra, tiến
trình còn thuộc một số nhóm bổ sung, chẳng hạn như `inet` (cho biết khả năng tạo
socket `AF_INET` và `AF_INET6`) và `sdcard_rw` (cho biết quyền đọc/ghi thẻ SD).

Root Profile của KernelSU cho phép tùy chỉnh UID, GID và nhóm cho tiến trình
root sau khi thực thi `su`. Ví dụ, Root Profile của một ứng dụng root có thể đặt
UID của nó thành `2000`, nghĩa là khi dùng `su`, quyền thực tế của ứng dụng ở
mức shell ADB. Ngoài ra, có thể xóa nhóm `inet`, ngăn lệnh `su` truy cập mạng.

<!-- tip title -->

LƯU Ý

App Profile chỉ kiểm soát quyền của tiến trình root sau khi dùng `su` và không
kiểm soát quyền của chính ứng dụng. Nếu một ứng dụng đã yêu cầu quyền truy cập
mạng, nó vẫn có thể truy cập mạng ngay cả khi không dùng `su`. Việc xóa nhóm
`inet` khỏi `su` chỉ ngăn `su` truy cập mạng.

<!-- /tip -->

Root Profile được thực thi trong kernel và không dựa vào hành vi tự nguyện của
các ứng dụng root, khác với việc chuyển đổi người dùng hoặc nhóm thông qua `su`.
Việc cấp quyền `su` hoàn toàn do người dùng kiểm soát, không phải nhà phát
triển.

### Capabilities

Capabilities là một cơ chế phân tách đặc quyền trong Linux.

Để thực hiện việc kiểm tra quyền, các bản triển khai `UNIX` truyền thống phân
biệt hai loại tiến trình: tiến trình đặc quyền (có user ID hiệu lực là `0`, gọi
là superuser hay root) và tiến trình không đặc quyền (có UID hiệu lực khác 0).
Tiến trình đặc quyền bỏ qua mọi kiểm tra quyền của kernel, trong khi tiến trình
không đặc quyền phải chịu kiểm tra quyền đầy đủ dựa trên thông tin xác thực của
tiến trình (thường là UID hiệu lực, GID hiệu lực và danh sách nhóm bổ sung).

Bắt đầu từ Linux 2.2, Linux chia các đặc quyền vốn thuộc về superuser thành các
đơn vị riêng biệt gọi là capabilities, có thể được bật và tắt độc lập.

Mỗi capability đại diện cho một hoặc nhiều đặc quyền. Ví dụ,
`CAP_DAC_READ_SEARCH` đại diện cho khả năng bỏ qua kiểm tra quyền khi đọc tệp,
cũng như quyền đọc và thực thi thư mục. Nếu người dùng có UID hiệu lực là `0`
(người dùng root) không có capability `CAP_DAC_READ_SEARCH` hoặc cao hơn, điều
đó nghĩa là ngay cả khi là root, họ cũng không thể tự do đọc tệp.

Root Profile của KernelSU cho phép tùy chỉnh capabilities của tiến trình root
sau khi thực thi `su`, qua đó cấp "đặc quyền root" một phần. Khác với UID và GID
nêu trên, một số ứng dụng root yêu cầu UID là `0` sau khi dùng `su`. Trong những
trường hợp đó, việc giới hạn capabilities của người dùng root có UID `0` này có
thể hạn chế các thao tác mà họ được phép thực hiện.

<!-- tip title -->

KHUYẾN NGHỊ MẠNH

[Tài liệu chính thức](https://man7.org/linux/man-pages/man7/capabilities.7.html)
về capability của Linux giải thích chi tiết những khả năng mà mỗi capability đại
diện. Nếu bạn dự định tùy chỉnh capabilities, rất khuyến khích bạn đọc tài liệu
này trước.

<!-- /tip -->

### SELinux

SELinux là một cơ chế Kiểm soát Truy cập Bắt buộc (MAC) mạnh mẽ. Nó hoạt động
theo nguyên tắc **mặc định từ chối**. Mọi hành động không được cho phép rõ ràng
đều bị từ chối.

SELinux có thể chạy ở hai chế độ toàn cục:

1. Chế độ Permissive: Các sự kiện từ chối được ghi log nhưng không bị cưỡng chế.
2. Chế độ Enforcing: Các sự kiện từ chối được ghi log và bị cưỡng chế.

<!-- warning -->

Các hệ thống Android hiện đại phụ thuộc rất nhiều vào SELinux để đảm bảo an ninh
toàn hệ thống. Rất khuyến nghị không sử dụng bất kỳ hệ thống tùy chỉnh nào chạy
ở "Chế độ Permissive", vì nó không mang lại lợi ích đáng kể nào so với một hệ
thống hoàn toàn mở.

<!-- /warning -->

Giải thích đầy đủ khái niệm SELinux khá phức tạp và nằm ngoài phạm vi tài liệu
này. Nên tìm hiểu cách nó hoạt động trước thông qua các tài nguyên sau:

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

Root Profile của KernelSU cho phép tùy chỉnh ngữ cảnh SELinux của tiến trình
root sau khi thực thi `su`. Có thể đặt các quy tắc kiểm soát truy cập cụ thể cho
ngữ cảnh này, cho phép kiểm soát chi tiết quyền root.

Trong các tình huống điển hình, khi một ứng dụng thực thi `su`, tiến trình được
chuyển sang miền SELinux có **quyền truy cập không hạn chế**, chẳng hạn như
`u:r:ksu:s0`. Thông qua Root Profile, miền này có thể được chuyển sang một miền
tùy chỉnh, ví dụ `u:r:app1:s0`, và có thể định nghĩa một loạt quy tắc cho miền
đó:

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Lưu ý rằng quy tắc `allow app1 * * *` chỉ dùng cho mục đích minh họa. Trong thực
tế, không nên sử dụng quy tắc này một cách rộng rãi, vì nó không khác mấy so với
chế độ Permissive.

### Leo thang đặc quyền

Nếu cấu hình của Root Profile không được đặt đúng, có thể xảy ra tình huống leo
thang đặc quyền. Các giới hạn mà Root Profile áp đặt có thể vô tình không có
hiệu lực.

Ví dụ, nếu bạn cấp quyền root cho người dùng shell ADB (một trường hợp phổ biến)
rồi cấp quyền root cho một ứng dụng thông thường, nhưng cấu hình Root Profile
của ứng dụng đó với UID 2000 (UID của người dùng shell ADB), thì ứng dụng có thể
có toàn quyền root bằng cách thực thi lệnh `su` hai lần:

1. Lần thực thi `su` đầu tiên sẽ chịu sự điều chỉnh của App Profile và chuyển
   sang UID `2000` (shell ADB) thay vì `0` (root).
2. Ở lần thực thi `su` thứ hai, vì UID là `2000` và quyền root đã được cấp cho
   UID `2000` (shell ADB) trong cấu hình, ứng dụng sẽ có đầy đủ đặc quyền root.

<!-- tip title -->

mẹo

Bạn có thể bật cờ `NO_NEW_PRIVS` trong `App Profile` tùy chỉnh của mình. Điều
này ngăn tiến trình thoát khỏi giới hạn và leo thang đặc quyền trở lại thông qua
lệnh `su`.

Tuy nhiên, cờ này **chỉ** ngăn KernelSU leo thang đặc quyền cho tiến trình; tiến
trình vẫn có thể thoát khỏi giới hạn bằng các cơ chế Linux khác.

Vì vậy, hãy hết sức cẩn thận với cài đặt quyền của bạn.

<!-- /tip -->

## Non-root profile

### Gỡ mount module

Ngay cả MetaModule cũng cung cấp cơ chế systemless để sửa đổi các phân vùng hệ
thống. Tuy nhiên, một số ứng dụng có thể nhạy cảm với hành vi này. Trong trường
hợp đó, chúng ta có thể gỡ mount các module được mount trong những ứng dụng này
bằng cách bật tùy chọn "Umount modules".

Ngoài ra, giao diện cài đặt của KernelSU Manager cung cấp tùy chọn "Umount
modules by default". Theo mặc định, tùy chọn này được **bật**, nghĩa là KernelSU
hoặc một số module sẽ gỡ mount module đối với ứng dụng này trừ khi có thêm cài
đặt khác. Nếu bạn không muốn dùng cài đặt này hoặc nếu nó ảnh hưởng đến một số
ứng dụng nhất định, bạn có các lựa chọn sau:

1. Giữ tùy chọn "Umount modules by default" ở trạng thái bật và tắt riêng tùy
   chọn "Umount modules" trong App Profile đối với các ứng dụng cần nạp module
   (hoạt động như một "danh sách cho phép").
2. Tắt tùy chọn "Umount modules by default" và bật riêng tùy chọn "Umount
   modules" trong App Profile đối với các ứng dụng cần nạp module (hoạt động như
   một "danh sách chặn").
