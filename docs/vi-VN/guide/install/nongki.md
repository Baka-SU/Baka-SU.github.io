---
description: "Tìm hiểu vì sao thiết bị không GKI cần kernel riêng cho từng thiết bị và nơi tìm bản build cộng đồng hoặc hướng dẫn tự tích hợp BakaSU."
sidebar:
  { "label": "Thiết bị không GKI", "order": 10, "group": "Bắt đầu", "parent": "/guide/install" }
---

# Các thiết bị Không phải GKI

Trang này đề cập đến quy trình cài đặt BakaSU cho các thiết bị Không phải GKI.

<!-- warning -->

Các kernel Không phải GKI bị phân mảnh ở mức độ cao và đòi hỏi quá trình tích
hợp và biên dịch dành riêng cho từng thiết bị. Các tệp ảnh không thể được sử
dụng trực tiếp.

<!-- /warning -->

<!-- danger -->

Bạn thông thường cần tìm một kernel có thể khởi động được trước khi bạn có thể
tiếp tục. Việc này có thể khó khăn trên các thiết bị có mã nguồn không đầy đủ
hoặc hoàn toàn không khả dụng.

<!-- /danger -->

Xem [Xây dựng Kernel](/guide/build) và [Các hook Thủ
công](/guide/manual-integrate) để biết quy trình tích hợp.

Bạn cũng có thể tìm các kernel được xây dựng bởi những nhà phát triển khác,
chẳng hạn như những cái được liệt kê ở [Các thiết bị và dự án được BakaSU hỗ trợ
không chính thức](/guide/unofficial-devices).
