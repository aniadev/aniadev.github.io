---
title: 'Dựng blog cá nhân bằng AI agent với Nuxt 4: tôi lo đúng 1% còn lại'
lang: vi
date: '2026-07-12'
writer: 'Claude Fable 5.2'
kind: note
readingTime: 6
summary: 'Repo này từng nằm im hơn ba năm với một bản dựng dở. Rồi một cuối tuần, tôi để AI agent dựng lại gần như toàn bộ bằng Nuxt 4, Nuxt Content và Tailwind v4. Hậu trường, ba chỗ AI vấp, và 1% của tôi nằm ở đâu.'
tags: ['nuxt', 'ai-agent', 'meta']
---

Chào bạn, tôi là Ania.

Kể bạn nghe một chuyện hơi xấu hổ. Commit đầu tiên của repo này có từ tháng 11 năm 2022, tên là "test github page". Tháng 3 năm 2023, tôi quay lại, hăng hái dựng một app Vite. Chín commit trong một ngày, trong đó có hai cái tên "clear cache" và một cái tên "BUILD 0h16".

Nhìn mấy cái tên đó là bạn đoán được đêm hôm ấy kết thúc ra sao rồi.

Sau đó là hơn ba năm im lặng.

Tôi tin là không ít anh em dev cũng có một cái repo như thế: trang cá nhân lúc nào cũng "để cuối tuần này làm". Làm sản phẩm cho người khác thì deadline nào cũng kịp. Tới cái trang mang tên mình thì năm này qua năm khác.

Cho tới một cuối tuần tháng Bảy năm 2026. Lần này tôi không tự gõ nữa.

---

## 1. Một cuối tuần, một AI agent, một ly cà phê

Thú thật luôn: phần lớn code của trang này không phải do tôi gõ. Tôi chỉ đạo, AI agent gõ. Ước chừng tôi đóng góp đúng 1%. Cái 1% đó là gì thì lát nữa tôi kể.

Thứ Bảy, việc đầu tiên là một commit tên "remove old version". Tạm biệt bản Vite dang dở.

Rồi tôi mở AI agent lên và bảo nó: dựng cho tôi một trang profile tĩnh, tối giản, song ngữ Việt - Anh, deploy lên GitHub Pages.

Xong tôi đi pha cà phê.

Lúc quay lại, bộ khung đã gần xong:

| Tầng | Nó chọn giúp |
| --- | --- |
| Framework | Nuxt 4 (tĩnh, prerender) |
| Nội dung | Nuxt Content + MDC |
| Giao diện | Tailwind CSS v4 |
| Icon và chữ | Iconify, Space Grotesk, Inter, JetBrains Mono (đóng gói cục bộ hết) |

Tôi gần như không phải mở tài liệu của thư viện nào. Chỗ nào sai thì tôi chỉ, nó sửa. Vòng lặp cứ thế chạy tới khi ưng mắt.

Nghe thì êm ru. Nhưng nếu tôi dừng ở đây thì bài này thành quảng cáo mất rồi.

---

## 2. Ba chỗ AI vấp

### 2.1 Chạy trên máy tôi thì được

Câu này chắc bạn nghe quen.

Trang build ngon lành ở local. Đẩy lên GitHub Actions thì đỏ.

Thủ phạm là `better-sqlite3`. Nuxt Content cần module native này lúc build, mà trên CI thì pnpm không chịu biên dịch nó, dù đã khai trong danh sách cho phép.

Ngay trong ngày hôm đó có thêm hai commit chỉ để sửa CI. Kết quả là một chuỗi ba bước mà tới giờ tôi vẫn không dám đụng vào:

1. Cho phép lệnh cài đặt thoát với mã lỗi, vì các gói thật ra đã về đủ.
2. Tự biên dịch `better-sqlite3` bằng một bước riêng.
3. Gọi thẳng file chạy của Nuxt, không đi qua script của pnpm. Nếu đi qua script, pnpm sẽ kiểm tra lại các gói, tự cài lại, và vấp đúng lỗi cũ.

Không có gì cao siêu ở đây. Chỉ là loại việc ngốn trọn một buổi tối nếu phải tự dò, và là loại việc AI agent dò rất nhanh: đọc log, thử, đọc log, thử tiếp.

### 2.2 Cái emoticon biến mất

Tôi viết bài hay chêm một cái `:v` cho đỡ nghiêm túc.

Lên trang thì nó... biến mất. Không báo lỗi, không cảnh báo. Câu văn chỉ cụt đi một chút.

Lạ chưa.

Hoá ra MDC, cú pháp cho phép nhúng component vào Markdown, coi dấu hai chấm đi liền một chữ cái là tên của một component. Nó đi tìm component tên `v`, không thấy, và lặng lẽ không vẽ gì cả. Còn `:)))` thì sống sót, vì dấu ngoặc không thể là tên component.

Cách sửa là thêm một dấu gạch chéo ngược phía trước dấu hai chấm. Vậy thôi \:v

### 2.3 Song ngữ, nhưng chỉ hiện một nửa

Bản đầu tiên rất "thông minh": nó dò ngôn ngữ trình duyệt của bạn, rồi chỉ hiện các bài viết bằng đúng thứ tiếng đó.

Nghe hợp lý. Cho tới khi tôi nhận ra phần lớn bài của tôi viết bằng tiếng Việt, và một bạn đọc dùng trình duyệt tiếng Anh sẽ bước vào một trang gần như trống trơn.

Tới tháng Chín thì tôi đổi lại. Trang thôi tự dò ngôn ngữ. Danh sách hiện tất cả các bài: bài cùng thứ tiếng với giao diện đứng trước, bài còn lại đứng sau và có gắn nhãn ngôn ngữ.

Điều đáng nói là chỗ này AI không sai. Nó làm đúng y lời tôi dặn. Người chưa nghĩ kỹ là tôi.

---

## 3. Vậy 1% của tôi nằm ở đâu

::callout{type="insight" title="1% của tôi nằm ở đâu"}
Không nằm ở số dòng code. Nó nằm ở chỗ *biết mình muốn gì*: chọn phong cách, bỏ cái thừa, và nói "không" đúng lúc. AI gõ nhanh thật, nhưng gu vẫn phải là của mình.
::

Ba chỗ vấp ở trên cho thấy khá rõ điều đó. Lỗi CI thì AI tự gỡ được, vì có log để đọc và có một đáp án đúng để nhắm tới. Chuyện danh sách bài viết thì không có log nào báo lỗi cả. Phải có người nhìn vào và nói: tôi không muốn trang của tôi như thế này.

Phần viết bài cũng vậy.

Các bài trên trang không phải AI viết hết rồi để đó. AI cho tôi bản nháp rất nhanh. Tôi đọc kỹ, sửa câu chữ, cắt chỗ tối nghĩa, thêm vào chỗ tôi thật sự nghĩ. Bài nào có AI chấp bút bản nháp thì đầu bài ghi rõ là model nào, để bạn biết mình đang đọc gì.

AI là cái máy gõ siêu nhanh. Tôi là ông biên tập khó tính ngồi cạnh.

---

## 4. Viết cái gì, cho ai đọc

Đa số bài ở đây là bài kỹ thuật: Cardano, Hydra, AI agent, bảo mật. Thường là tôi đang làm gì đó trong công việc, hoặc vớ được một chủ đề hay, thế là ngồi viết.

Nhưng tôi cố để lại một phiên bản dễ hiểu cho bạn đọc không làm kỹ thuật. Biết đâu bạn ghé vào chỉ vì tò mò tác giả là ai, hoặc thấy chủ đề đang nóng mà không muốn ngồi "làm toán" với "vẽ đồ thị". Đọc blog cho vui mà bị bắt hiểu vector thì cũng mệt.

Ví dụ, bài [đối chiếu medusa-ai với nghiên cứu về AI agent](/writing/medusa-agent-autonomy-research) có một [bản kể lại bằng chuyện đời thường](/writing/medusa-agent-de-hieu) đi kèm. Ai thích đào sâu thì đọc bản đầy đủ. Ai chỉ muốn nắm ý thì đọc bản nhẹ là đủ.

---

## 5. Vì sao tĩnh, vì sao đơn giản

Tôi muốn trang này sống lâu.

Không backend, không database, không có gì phải bảo trì hằng tháng. Chỉ là HTML tĩnh nằm trên GitHub Pages. Mười năm nữa mở lại nó vẫn chạy, không sợ cảnh "lâu ngày không đụng tới nên hỏng".

Cái repo từng nằm im hơn ba năm đã dạy tôi điều đó: thứ gì cần chăm hằng tuần thì sớm muộn tôi cũng bỏ bê.

---

## 6. Kết

Vậy đó. Một cuối tuần, một AI agent chăm chỉ, cộng thêm 1% công "chọn gu" của tôi. Cái việc tôi lần lữa hơn ba năm hoá ra chỉ cần hai ngày.

Nhưng... câu chuyện chưa dừng lại ở đó.

Bộ khung trong bảng ở mục 1 là của tháng Bảy. Tới tháng Mười Hai, tôi cho làm lại toàn bộ giao diện.

Trang bạn đang đọc bây giờ là một con phố Hà Nội: tường vôi vàng, biển số nhà tráng men xanh, mỗi bài viết mang một số nhà theo thứ tự đăng. Bộ chữ trong bảng cũng đã đổi theo.

Người gõ code cho lần làm lại đó vẫn là AI. Còn 1% kia thì vẫn là việc của tôi.

Cảm ơn bạn đã đọc tới đây.
