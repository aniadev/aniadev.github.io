---
version: 1
slug: "app-pages-index-vue"
primary_target: "app/pages/index.vue"
related_targets: ["app/layouts/default.vue","app/pages/projects.vue","app/pages/about.vue","app/pages/writing/index.vue","app/pages/writing/[...slug].vue"]
---

# Surface brief: trang chủ và toàn bộ khung trang của aniadev.github.io

Scope: trang chủ (Experience), cùng khung trang dùng chung cho /projects, /about (Experience) và /writing, bài viết (Read). Thế giới thị giác mới thay thế hoàn toàn bản Swiss-minimal cũ.

Visitor: khách hàng/đối tác Cardano và doanh nghiệp muốn đưa AI Agent vào vận hành (ưu tiên 1), dev cộng đồng (ưu tiên 2). Hành động chính: liên hệ làm việc (email). Hành động phụ: mở dự án, đọc bài.

Phải giữ: song ngữ, route hiện có, MDC callout/figure/video, dark mode, thứ tự ưu tiên Hydra > medusa-ai > OSS.

Chưa quyết: ảnh chân dung thật (người dùng sẽ cung cấp; trang để sẵn khung, không dùng ảnh giả).

## Direction contract

THESIS: Mỗi việc Ania làm có một địa chỉ. Trang là một con phố Hà Nội: tên người là biển tên phố, dự án là số nhà đánh theo thứ tự ưu tiên, đường dẫn là địa chỉ lồng nhau (số/ngõ/phố). Từ chối mẫu hero tối + lưới thẻ dự án của portfolio dev.

OWN-WORLD: Tường quét vôi vàng Hà Nội (#dca63e) phủ vùng lớn; biển men xanh cobalt (#1b3f95) có viền trắng trong và hai đinh tán; chữ men trắng ngà (#f3efe3); xanh cửa chớp (#2f5d4b) làm vai phụ; mực nâu đen (#231a0c) cho chữ trên tường. Biển dùng một khuôn duy nhất. Chữ biển: Big Shoulders Display in hoa; chữ đọc: Be Vietnam Pro; số liệu/địa chỉ: JetBrains Mono. Dark mode là phố ban đêm: tường chìm vào bóng, chỉ biển men sáng, không glow.

STORY: Khách hiểu ngay Ania xây Layer 2 trên Cardano, SDK chạy thật và AI Agent; thấy các số nhà là dự án có thật; tin vì có repo, bài viết, câu chuyện chuyển ngành; bấm biển "Liên hệ làm việc".

FIRST VIEWPORT: Desktop: tường vàng tràn màn hình. Trái 7 cột: biển tên phố lớn nghiêng nhẹ, PHỐ / PHẠM HẢI / ANIA · HÀ NỘI; dưới là một câu giới thiệu 28-30px trên tường; dưới nữa biển men "Liên hệ làm việc" (mailto) và liên kết gạch chân "Tất cả dự án" (/projects; đổi từ "Xem các số nhà" vì khách hàng cần chữ nói rõ đích đến, còn bốn biển số nhà bên phải đã là lối vào từng dự án). Phải 5 cột: dọc bốn biển số nhà 01-04 (HydraOne, hydra-sdk, hexcore, medusa-ai), mỗi biển bấm được. Mobile: biển tên phố trên cùng, câu giới thiệu, nút, rồi dãy số nhà.

FORM: Biển số nhà Hà Nội, vị trí 7 trong danh sách grounded của tôi (assigned). seed:7488bae42b7049e4. Raise từ challenger bị loại: một hướng đi duy nhất (pulp), một nguồn sáng cho dark mode (mezzotint), một khuôn biển lặp lại làm thước (VU-meter), một trục dọc số nhà cho mọi khối (deep dive). Tương tác đặc trưng: biển số nhà treo trên đinh tán, khi hover/focus lắc nhẹ quanh đinh tán rồi đứng lại; khi tải trang các biển "treo lên" một lần theo thứ tự số nhà.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
