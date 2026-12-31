---
sidebar: { group: "Khác biệt với KernelSU", order: 9 }
description: Điều chỉnh WebUI module KernelSU cho Wear OS với khả năng phát hiện đồng hồ, cài đặt hiển thị và API nhập liệu xoay của BakaSU.
---

# WebUI

BakaSU mở rộng [WebUI module của KernelSU](/kernelsu/module-webui/) với bốn hàm
trợ giúp JavaScript dành cho Wear OS. Bạn có thể dùng cùng một
`webroot/index.html` trên điện thoại và đồng hồ. Hãy chọn bố cục dựa trên **nơi
WebUI được hiển thị**, chứ không phải nơi module được cài đặt.

## Phát hiện đồng hồ cục bộ {#detect-watch}

`isRunningInWearOS()` chỉ trả về `true` khi WebUI chạy trực tiếp trên đồng hồ
Wear OS. Hàm trả về `false` trên điện thoại, kể cả khi điện thoại hiển thị từ xa
một module của đồng hồ. Hàm cũng trả về `false` nếu trình quản lý không có API
này.

Các hàm trợ giúp trên trang này đến từ [thư viện JavaScript của
BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). [Thư viện
`kernelsu` upstream](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
không xuất các hàm này. Nếu dùng thư viện upstream, bạn có thể kiểm tra trực
tiếp cầu nối JavaScript của trình quản lý:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Thích ứng với màn hình {#environment}

`getWearOSEnvironmentInfo()` trả về `null` khi không ở trong WebUI đồng hồ cục
bộ hoặc khi API không khả dụng. Ngược lại, hàm trả về một đối tượng với các
trường sau:

| Trường      | Ý nghĩa                                                                                  |
| ----------- | ---------------------------------------------------------------------------------------- |
| `version`   | Phiên bản định dạng dữ liệu môi trường, hiện tại là `1`.                                 |
| `scale`     | Hệ số tỉ lệ trang hiện tại. `1` nghĩa là kích thước gốc.                                 |
| `round`     | `true` đối với màn hình tròn. Hãy giữ các điều khiển quan trọng tránh xa các góc.        |
| `hourCycle` | Định dạng thời gian của đồng hồ: `h12` cho đồng hồ 12 giờ hoặc `h23` cho đồng hồ 24 giờ. |

Hãy đọc các giá trị ban đầu khi trang mở. Khi một giá trị thay đổi, trình quản
lý phát sự kiện `wear-environment-change` trên `window` với đối tượng đã cập
nhật nằm trong `event.detail`.

Ví dụ bên dưới sử dụng trực tiếp cầu nối. Khác với hàm trợ giúp,
`wearWebUi.getWearOSEnvironmentInfo()` trả về một chuỗi JSON. Hãy phân tích cú
pháp nó một lần; sự kiện đã chứa sẵn một đối tượng.

```javascript
function updateLayout(info) {
  document.documentElement.classList.toggle('round', info.round);
}

const snapshot = window.wearWebUi?.getWearOSEnvironmentInfo?.();
if (snapshot) {
  updateLayout(JSON.parse(snapshot));
  window.addEventListener('wear-environment-change', event => {
    updateLayout(event.detail);
  });
}
```

```css
.round main {
  padding-inline: 15%;
}
```

## Kiểm soát tỉ lệ trang {#scaling}

BakaSU bật tỉ lệ trang theo mặc định trên đồng hồ. Nếu bố cục của bạn đã vừa với
đồng hồ ở kích thước gốc, hãy gọi `setScaleForWebViewEnable(false)`. Lệnh này
đặt tỉ lệ thành `1` và ẩn điều khiển kích thước trang mà không thay đổi thu
phóng chữ. Hãy truyền `true` hoặc bỏ qua đối số **khi dùng hàm trợ giúp** để
khôi phục tỉ lệ.

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Đặt lại nhập liệu xoay {#rotary}

Sau khi đóng một bảng có thể cuộn, hãy gọi `resetRotaryTarget()` để hướng lần
cuộn núm vặn hoặc viền bezel tiếp theo vào giữa khung nhìn. Lệnh này đặt lại mục
tiêu nhập liệu, không đặt lại vị trí cuộn của trang.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Cả hai hàm trợ giúp điều khiển đều không làm gì trên điện thoại, trong chế độ
xem đồng hành từ xa hoặc khi trình quản lý không có API tương ứng.
