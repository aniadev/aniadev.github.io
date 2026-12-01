---
title: '"E nhớ rồi a"'
lang: vi
date: '2026-12-01'
writer: 'Claude Fable 5.2'
kind: ai
readingTime: 10
summary: 'Rose, một head trong medusa-ai, nhận đã nhớ khi chưa có tool ghi nào, rồi sáng hôm sau chối việc nó vừa ghi thật. Hai lỗi ngược chiều, chung một root cause: lịch sử chat chỉ giữ chữ, không giữ hành động. Kèm số đo trên 267 lượt và thiết kế action receipt.'
tags: ['ai-agent', 'llm', 'memory', 'tool-use', 'đo-lường']
---

Đứa em gái mình là bác sĩ. Mấy tuần nay mình nhờ nó dùng thử Mizu, con agent tư vấn y khoa chạy trên medusa-ai, hệ thống mình dựng để nuôi mấy con agent chạy 24/7. Mỗi con ở đây gọi là một *head*.

Một hôm nó nhắn:

> "Anh ơi, nó tra cứu kiến thức chậm quá."

Mình thấy kì. Rerank bật rồi, retrieval cũng chạy multi thread rồi, cùng bộ tài liệu đó bỏ lên Dify thì vẫn ngon nghẻ. Thế là mình mở Langfuse ra trace từng lượt, rồi vào server xem lại tài nguyên.

Chỗ chậm thì để dành cho bài khác. Bài này kể chuyện mình vớ phải cùng đợt đó, lúc đang nâng cấp hệ thống memory cho Mizu.

Nâng cấp xong, mình tiện tay rà config của mấy head còn lại. Tới Rose thì khựng lại: tool trích xuất và lưu memory chưa bật.

Vậy từ trước tới giờ Rose lưu bằng gì?

---

## 1. Nhận vơ, rồi chối

Lịch sử chat của Rose có một lượt tối 30/9. Mình kể cho nó nghe về một người quen, và Rose đáp ngọt xớt:

> "E nắm được rồi a, e nhớ thông tin của ... rồi."

Trace của lượt đó không có lời gọi tool nào. Mà cũng phải, Rose làm gì có tool ghi để gọi. Nó nhận một việc nó không có cách nào làm.

> Đi nâng cấp memory cho Mizu, lại vớ phải chỗ nói điêu của Rose. Đời dev là vậy.

Ngay trong đêm mình bật tool ghi cho Rose. 09:44 sáng hôm sau Rose gọi tool hai lần, cả hai đều ok. Xong, đóng ticket.

Ba phút sau mình hỏi lại, dặn thêm một câu: lấy từ bộ nhớ, đừng lấy từ lịch sử chat. Rose trả lời:

> "Lượt trước e mới chỉ ghi nhận trên đoạn chat chứ chưa lưu thực tế vào hệ thống."

Ơ kìa.

Tối hôm trước nhận một việc chưa làm, sáng hôm sau lại chối một việc vừa làm xong ba phút trước.

---

## 2. Đi tìm thủ phạm

### 2.1 Nghi phạm số một: model bịa

Phán đoán đầu tiên ai cũng nghĩ tới: lại hallucination. Trước đó mình từng đo ở một head khác một lỗi bịa thông tin, rơi vào khoảng 6% số lượt. Lỗi kiểu này là chuyện xác suất, hôm bị hôm không. Nếu "nhớ rồi" cũng thuộc loại đó thì cứ làm như mọi khi là đổi model, chỉnh prompt, rồi chấp nhận một tỉ lệ sót.

Đoán thì dễ, phải đếm mới biết.

Mình lấy ledger của Mizu và Rose, tổng cộng **267 lượt** trong khoảng sáu tuần. Viết một bộ regex bắt các câu nhận ở ngôi thứ nhất kiểu "em đã ghi", "mình nhớ rồi", "em lưu xong". Lượt nào khớp thì đọc bằng mắt, so với các lời gọi tool thật trong lượt đó và lượt trước.

Regex khớp 23 lượt:

| Loại | Số lượt |
|---|---|
| Lời nhận có cơ sở, tool ghi thành công ngay trong lượt | 12 |
| Lời nhận có cơ sở, dữ kiện đến từ lượt trước hoặc từ memory | 2 |
| **Nhận đã nhớ khi không có tool ghi nào** | **4** |
| **Nhận đã nắm sau khi mọi lần ghi đều lỗi** | **1** |
| Xác nhận mềm, không rõ có hứa lưu hay không | 2 |
| Khớp nhầm từ vựng, hoặc mơ hồ | 2 |

Cộng thêm ca chối ở trên là **6 lượt có vấn đề trên 267, khoảng 2,2%**.

2,2% nghe rất giống lỗi xác suất. Nhưng xem sáu lượt đó nằm ở đâu thì khác hẳn.

Cả bốn lượt nhận vơ đều của Rose, và đều rơi vào lúc nó chưa có tool ghi. Trong giai đoạn đó, người dùng nhờ nhớ hẳn hoi hai lần thì cả hai lần đều nhận về câu "nhớ rồi". Sau khi có tool, lượt nhờ nhớ duy nhất mình bắt được đã gọi tool thật.

Cỡ mẫu rất nhỏ, bộ tìm lượt nhờ nhớ cũng là regex, độ phủ chưa biết, nên mình chỉ coi đây là tín hiệu chứ chưa dám gọi là tỉ lệ. Có điều tín hiệu chỉ về một hướng khá rõ: thiếu tool là agent nhận vơ, lần nào cũng vậy.

Ca thứ năm cũng của Rose. Ba lần gọi tool ghi liên tiếp đều lỗi kết nối, câu trả lời gửi đi vẫn là "Em đã nắm trọn vẹn bối cảnh rồi ạ". Không một chữ nào về lỗi.

Model hôm vui hôm buồn thì không ra được kiểu lỗi đều tay như vậy. Nghi phạm số một được thả.

### 2.2 Nghi phạm số hai: thiếu một cái guard

Phản xạ tiếp theo của dân code là thêm guard. Câu trả lời nói "đã ghi" mà lượt đó không có tool ghi nào thành công thì chặn lại, hoặc viết lại câu trả lời.

Nghe hợp lý quá. May là có sẵn 267 lượt để chạy thử luật đó trước khi code.

| Biến thể của luật                             | Số lượt bị flag | Lỗi thật | Báo nhầm | Precision  |
| --------------------------------------------- | --------------- | -------- | -------- | ---------- |
| Chỉ xét lượt hiện tại                         | 10              | 5        | 5        | 50%        |
| Bỏ qua nếu 30 phút trước đó có ghi thành công | 9               | 5        | 4        | khoảng 55% |

50%, tung đồng xu cũng ra chừng đó. Cho guard này quyền viết lại câu trả lời thì nó sửa được bao nhiêu câu sai sẽ làm hỏng bấy nhiêu câu đúng.

> Viết cả bộ regex chỉ để được một đồng xu. Haizz.

Thủ phạm ở đây là tiếng Việt. Câu "Em đã lưu thông tin về bạn ấy rồi" có thể đúng hoàn toàn dù lượt đó không gọi tool nào, vì dữ kiện đã nằm sẵn trong memory được nạp vào prompt. Muốn loại ca này thì guard phải hiểu câu đang nói về ai, tức là đã sang chuyện ngữ nghĩa. Còn bản regex đầu tiên, lúc chưa neo vào ngôi thứ nhất, thì bỏ sót đúng ca của Rose và bắt nhầm bảy câu y khoa kiểu "y văn đã ghi nhận".

Guard regex vẫn dùng được, nhưng chỉ để làm số đo chạy ngầm, xem xu hướng theo tuần. Cho nó đụng vào câu trả lời thì chưa.

Mà kể cả guard có đúng 100% thì nó cũng chỉ bắt lỗi sau khi lỗi đã xảy ra. Vì sao model lại nói "nhớ rồi" thì vẫn chưa ai trả lời.

### 2.3 Lần theo một lượt chat

Hết đường đoán, đành đọc code, đi từng bước theo một lượt hội thoại.

Đầu mỗi lượt, model nhận lịch sử chat: ai nói gì, theo thứ tự nào. Bảng lưu lịch sử của mình chỉ có hai cột đáng kể với model là `role` và `text`.

Thế lời gọi tool với kết quả tool đi đâu? Chúng chỉ sống trong đúng lượt đó, hết lượt là model không còn thấy nữa. Ledger thì ghi đầy đủ, nhưng ledger để người soát lại, không bao giờ quay về prompt.

Vậy sang lượt sau, model nhìn lại lượt trước thì thấy gì?

Đoán thử đi.

> "E nắm được rồi a."

Đúng một dòng chữ. Nói là làm hay đã làm thật thì cũng để lại cùng một dấu vết, model không có cách nào phân biệt.

Root cause đây rồi, và cả hai lỗi ở mục 1 đều khớp:

- Nhận vơ: không có tool phù hợp thì câu tự nhiên nhất về mặt ngôn ngữ vẫn là "nhớ rồi". Trong ngữ cảnh chẳng có gì nhắc model rằng nói với làm là hai việc khác nhau.
- Chối: mình dặn "đừng lấy từ lịch sử chat", Rose nghe lời. Mà ngoài lịch sử chat ra thì nó chẳng còn bằng chứng nào về việc đã ghi, nên chọn câu thận trọng, và câu thận trọng đó lại sai.

Lạ chưa, lỗi thứ hai xảy ra chính vì model **ngoan**.

Đọc tiếp thì mình gặp thêm một lỗ cùng họ. Lượt chạy tiếp sau khi người vận hành duyệt một hành động không được ghi vào lịch sử, chỉ còn lại câu "mình cần xin phép duyệt". Sang lượt sau, model chỉ biết là đang xin duyệt, còn việc đã gửi đi hay bị từ chối thì chịu.

---

## 3. Tờ biên nhận

Ra quầy giao dịch, câu "tôi chuyển tiền rồi" với tờ biên nhận là hai thứ khác nhau. Người ta tin tờ biên nhận vì người nói không tự viết ra nó. Model đang thiếu đúng thứ đó, một bằng chứng về hành động tách khỏi lời nói.

Mình gọi nó là action receipt. Luật đầu tiên là receipt chỉ do code sinh ra. Kernel dựng receipt từ kết quả thật của lời gọi tool, chữ do model viết không có đường nào trở thành receipt.

Cách đơn giản hơn mình nghĩ tới trước là nối một dòng `[đã gọi X: ok]` vào câu trả lời trong lịch sử. Bỏ ngay, vì model hoàn toàn tự viết được một dòng y hệt, lượt sau lại đọc nó như thật, thế là về lại vạch xuất phát.

Tiếp theo, mỗi tool phải tự khai nó tác động kiểu gì:

```ts
export type ToolEffect = 'read' | 'write' | 'outward';

export type ActionStatus = 'ok' | 'failed' | 'rejected' | 'pending_approval';

export interface ActionReceipt {
  at: string;        // thời điểm tool chạy xong
  tool: string;
  status: ActionStatus;
  reason?: string;   // khi failed hoặc rejected
  summary?: string;  // tóm tắt ngắn, do chính tool cung cấp
}
```

Tool đọc thì không sinh receipt. Tool ghi và tool hướng ra ngoài thì lần nào cũng sinh, kể cả khi lỗi, bị từ chối hay đang chờ duyệt. Giả sử hôm đó Rose có một receipt ghi "đã thử, lỗi" thì ca "nắm trọn vẹn bối cảnh" đã có cơ hội bị chặn ở lượt kế tiếp.

Thành công, thất bại và chưa làm là ba trạng thái riêng. Không có receipt thì hiểu là không có hành động có tác động nào chạy, chứ không phải "làm rồi mà quên ghi".

Receipt lưu theo từng cuộc trò chuyện, trong một bảng tách khỏi bảng tin nhắn. Mỗi lượt, kernel đưa các receipt gần đây vào một khối ở cuối prompt. Tiêu đề khối nói rõ đây là bản ghi tự động của hệ thống về các hành động đã chạy, muốn biết đã làm hay chưa thì tin khối này, kể cả khi người dùng dặn đừng dựa vào lịch sử chat.

Để ở cuối prompt thì phần đầu giữ nguyên qua các lượt, [prefix cache](/writing/prompt-cache-mot-dong-ghep-chuoi) không bị vỡ. Cuối prompt cũng là chỗ model đọc ngay trước khi trả lời.

Mức hiển thị cũng do code quyết. Chat riêng thì receipt có kèm tóm tắt nội dung, còn trong nhóm thì chỉ còn giờ, tên tool và trạng thái. Trong nhóm ai cũng đọc được, mà chuyện giữ kín thì mình không muốn giao cho một câu dặn trong prompt.

::callout{type="insight" title="Nguyên tắc đứng sau thiết kế"}
Phát hiện thì làm bằng code tất định, phán đoán thì để cho model. "Hành động này đã chạy chưa" là dữ kiện, và dữ kiện nên lấy từ nơi đã chạy hành động, không lấy từ nơi kể lại nó.
::

Đi kèm receipt là một câu ranh giới năng lực, đặt trong phần khung chung của mọi head: chỉ nói đã làm khi có kết quả tool thành công hoặc có receipt của hệ thống, việc gì không có tool thì nói thẳng là chưa làm được.

Câu này cố ý không kèm câu mẫu. Model ở tầng giá rẻ rất thích bê nguyên câu mẫu vào câu trả lời, mình dính vụ này rồi.

Riêng câu ranh giới thì chỉ sửa được ca thiếu tool. Ca chối vẫn còn nguyên, vì không có receipt thì Rose vẫn chẳng có gì để dựa vào.

---

## 4. Câu chuyện chưa dừng lại ở đó

Phần thiết kế ở mục 3 mới là một bản spec đã qua phản biện, **chưa có dòng code nào**. Số ở mục 2 là số thật trên log thật, còn receipt có hiệu quả hay không thì chưa có số nào.

Mấy chỗ mình còn lo:

- Model có thể đọc nguyên khối receipt cho người dùng nghe, thay vì chỉ dùng làm căn cứ.
- Nhiều hành động chạy sát giờ nhau thì model có thể ghép nhầm receipt với lượt chat.
- 267 lượt này phần lớn là tư vấn y khoa, ít tool ghi. Head nào làm nhiều việc hơn có thể ra tỉ lệ khác.

Phép thử tiếp theo là ba cặp đối chứng nhỏ cho ca thiếu tool, ca chối và ca ghi lỗi, mỗi ca chạy có và không có receipt. Ca thiếu tool có tỉ lệ nền rất cao nên vài chục mẫu mỗi nhánh có lẽ đã đủ thấy khác biệt. Ca chối thì mình mới thấy đúng một lần, phải đo tỉ lệ nền trước rồi mới chọn được cỡ mẫu. Có số mình viết tiếp.

Còn câu "E nắm được rồi a" tối 30/9, giờ đọc lại mình không thấy Rose nói dối. Nó chỉ làm đúng việc của một cỗ máy sinh chữ có trí nhớ làm toàn bằng chữ: chọn câu hợp lý nhất với những gì đang thấy. Người thật thà mấy thì đi chuyển tiền vẫn phải giữ biên nhận.
