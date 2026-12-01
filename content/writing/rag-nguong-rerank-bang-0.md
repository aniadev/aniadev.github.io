---
title: 'RAG và ngưỡng rerank bằng 0: người thủ thư không bao giờ nói "không có"'
lang: vi
date: '2026-12-01'
writer: 'Claude Fable 5.2'
kind: ai
readingTime: 10
summary: 'Kho tri thức không có chủ đề được hỏi, nhưng tool vẫn trả "tìm thấy" kèm bốn đoạn lạc đề. Ba chỗ hỏng quanh một ngưỡng rerank bằng 0, trạng thái thứ ba `weak`, và một bảng hiệu chuẩn cho thấy không có ngưỡng nào tách sạch đúng với sai.'
tags: ['rag', 'reranker', 'llm', 'ai-agent', 'đo-lường']
---

Ngày xưa, ở một thư viện nọ, có một bác thủ thư cực kỳ tận tụy.

Các bạn hỏi bác về một căn bệnh mà thư viện không có cuốn nào viết. Bác vẫn đi vào giữa các kệ sách, rồi quay ra với bốn cuốn trên tay. Bốn cuốn đó nói về một căn bệnh khác hẳn. Trên phiếu mượn, bác đóng một con dấu đỏ chót: **TÌM THẤY**.

Bác không nói dối. Bác chỉ chưa bao giờ được dạy cách nói "không có".

Hệ thống RAG của tôi từng có đúng một bác thủ thư như vậy. Và tôi đã để bác ấy làm việc ở... quầy tư vấn y khoa.

Nếu các bạn đang chạy RAG có reranker, và trong config có dòng nào na ná `scoreThreshold: 0`, thì bài này dành cho các bạn.

---

## 1. Chuyện gì đã xảy ra

Mizu là head tư vấn y khoa trong medusa-ai, hệ thống agent tôi tự vận hành. Khi cần căn cứ, Mizu gọi một tool tra kho tri thức (knowledge base, viết tắt là KB) nội bộ.

Một lần tra đi qua hai chặng. Chặng truy hồi lấy về 20 đoạn ứng viên. Sau đó một reranker dạng cross-encoder chấm điểm lại từng đoạn và giữ 4 đoạn cao nhất. Bạn nào chưa quen hai chặng này thì [bài RAG từ con số 0](/writing/rag-tu-con-so-0-bidly-dify) có giải thích từ đầu.

Trong một lượt benchmark, câu truy vấn hỏi về chẩn đoán và kháng sinh điều trị melioidosis.

KB của tôi **không có** mục nào về bệnh này.

Tool trả về trạng thái `hit`, kèm bốn đoạn trích từ một tài liệu hướng dẫn điều trị bệnh trẻ em. Nội dung là bảng kháng sinh cho viêm màng não mủ. Điểm rerank của bốn đoạn: 1,43, 0,45, 0,28 và 0,08. Ở một lần tra khác trong cùng lượt, còn có đoạn mang điểm −1,23 tới được model.

Điểm âm. Vẫn được đưa cho model. Kèm nhãn "tìm thấy".

May là lượt đó không dẫn tới câu trả lời sai. Model tự đọc nội dung, nhận ra bốn đoạn chẳng liên quan gì tới melioidosis, và tự phủ nhận nhãn của tool.

Nhưng tôi không vui nổi với kết cục đó. Thứ cứu lượt ấy là năng lực của model, không phải một đảm bảo nào của hệ thống. Đổi sang một model yếu hơn, rất có thể nó đã lấy thẳng bảng kháng sinh của bệnh này dùng cho bệnh kia.

Vậy hà cớ gì một KB không có chủ đề lại trả về `hit`?

---

## 2. Đi tìm thủ phạm

Lần theo đường đi của điểm số, tôi tìm ra không phải một, mà ba chỗ hỏng đứng cạnh nhau.

### 2.1 Ngưỡng đang bằng 0

Trong config có đúng một dòng như vầy:

```json
{ "rerank": { "enabled": true, "topK": 4, "scoreThreshold": 0 } }
```

Số 0 nhìn thì vô hại. Vấn đề là điểm của cross-encoder ở đây là logit thô, không phải xác suất. Nó không nằm trong khoảng từ 0 đến 1, và điểm âm là chuyện rất bình thường.

Đặt ngưỡng ở mốc 0 trên thang logit tương đương với một yêu cầu cực thấp: đoạn này có vẻ liên quan nhiều hơn là không liên quan, dù chỉ nhỉnh hơn một chút.

### 2.2 Ngưỡng chỉ kiểm tra đoạn đứng đầu

Điều kiện trong code chỉ so điểm của đoạn top-1 với ngưỡng. Đoạn đầu qua được là cả bốn đoạn đi theo.

Kể cả đoạn điểm âm.

Tưởng tượng một trạm kiểm soát chỉ xem giấy tờ của người đi đầu đoàn. Người đầu hợp lệ thì cả đoàn đi qua, không ai hỏi gì thêm.

### 2.3 Tool gộp tất cả thành một nhãn hai giá trị

Tool không đọc lại điểm số. Nó chỉ chuyển tiếp một cờ `found`, đúng hoặc sai. Mọi sắc thái giữa "khớp chắc chắn" và "khớp gượng" đều mất ở bước này.

Ba chỗ hỏng, mỗi chỗ nhìn riêng thì đều nhỏ. Nhưng chuyện chưa hết.

### 2.4 Luật chống bịa không bao giờ được gọi tên

Trong phần chỉ dẫn hành vi của Mizu có một luật chống bịa: khi tool trả `found:false`, phải nói rõ là chưa có trong tài liệu tham khảo, và không lấy kiến thức nền để bù vào.

Tôi từng coi luật đó là hàng rào chính. Viết xong còn thấy yên tâm lắm.

Giờ nhìn lại cách reranker làm việc. Nó **luôn** phải xếp hạng một thứ gì đó. Với ngưỡng 0, đoạn đứng đầu hầu như luôn vượt qua. Vậy thì `found:false` gần như không xảy ra khi KB thiếu chủ đề.

> Luật chống bịa có đó, nhưng điều kiện để kích hoạt nó gần như không bao giờ xuất hiện.

Hàng rào không đổ. Nó chỉ được dựng ở một lối mà không ai đi qua.

Và nó hỏng theo chiều đáng lo nhất: với cấu hình này, KB càng thiếu một chủ đề thì khả năng trả về một `hit` sai cho chủ đề đó càng cao, chứ không thấp đi.

---

## 3. Dạy bác thủ thư câu thứ ba

Cách sửa có hai phần.

**Lọc theo từng đoạn.** Mọi đoạn dưới ngưỡng sàn đều bị bỏ, không chỉ xét đoạn đầu. Việc lọc diễn ra sau khi rerank và trước khi cắt lấy 4 đoạn. Lọc xong mà không còn đoạn nào thì kết quả là `miss`.

**Thêm một trạng thái thứ ba.** Thay cho một ngưỡng, giờ có hai: ngưỡng sàn và ngưỡng tin cậy. Khoảng giữa hai ngưỡng có tên riêng là `weak`.

| Trạng thái | Điều kiện | Model được yêu cầu làm gì |
|---|---|---|
| `hit` | Đoạn top-1 đạt ngưỡng tin cậy | Dùng bình thường, vẫn dẫn nguồn |
| `weak` | Có đoạn qua ngưỡng sàn, nhưng top-1 dưới ngưỡng tin cậy | Được đọc, phải nói rõ là chưa chắc đúng chủ đề, không dùng làm căn cứ cho con số lâm sàng |
| `miss` | Không đoạn nào qua ngưỡng sàn | Nói rõ là chưa có trong tài liệu tham khảo |
| `error` | Lỗi hạ tầng | Báo lỗi, không coi là `miss` |

Đừng bỏ qua hàng cuối. Một lần tra bị lỗi kết nối và một lần tra không tìm thấy gì là hai sự kiện khác nhau. Gộp chúng lại thì hệ thống sẽ nói "tài liệu không có", trong khi sự thật là "tôi chưa đọc được tài liệu".

Bác thủ thư giờ có thêm một câu để nói: "Tôi tìm được vài cuốn có vẻ liên quan, nhưng tôi không chắc chúng đúng thứ anh cần."

Phần code tới đây là xong. Phần khó bây giờ mới bắt đầu.

---

## 4. Hai ngưỡng thì là hai con số nào?

Phản xạ đầu tiên: ngưỡng 0 thấp quá thì nâng lên. 0,5 nghe ổn. Hay 1 cho chắc?

Bản thiết kế có một câu mà tôi giữ nguyên văn: **không ai được đoán hai con số này.**

Thế là phải đo. Có hai nguồn dữ liệu.

Nguồn thứ nhất là một bộ 29 câu truy vấn soạn sẵn, chạy qua đúng đường mà Mizu dùng khi vận hành. Trong đó 17 câu thuộc chủ đề KB có đáp án, và 12 câu thuộc chủ đề KB chắc chắn không có, gồm cả mấy câu ngoài y khoa. Bộ này chạy hai lần, 580 cặp truy vấn và đoạn văn cho điểm trùng nhau hoàn toàn. Tức là điểm số lặp lại được.

Nguồn thứ hai là log vận hành: 388 lần tra thật, trong đó 312 lần có điểm, rút gọn còn 309 cặp không trùng nhau.

Một giới hạn phải nói trước: nhãn "đúng chủ đề" ở cả hai nguồn do một agent chấm, dựa trên phần đầu của đoạn trích. Không phải bác sĩ chấm. Một số đoạn chỉ là tiêu đề mục nên không đủ thông tin để chấm. Các tỉ lệ dưới đây vì vậy là ước lượng.

Đây là tỉ lệ đúng chủ đề theo dải điểm của đoạn top-1, tính trên log vận hành:

| Dải điểm top-1 | Số cặp | Tỉ lệ đúng chủ đề (trên các cặp chấm được) |
|---|---|---|
| từ 0 đến dưới 0,5 | 25 | khoảng 33% |
| từ 0,5 đến dưới 0,75 | 14 | khoảng 36% |
| từ 0,75 đến dưới 1,5 | 81 | khoảng 55% |
| từ 1,5 đến dưới 2 | 36 | khoảng 52% |
| từ 2 đến dưới 2,5 | 45 | khoảng 76% |
| từ 2,5 đến dưới 3 | 39 | khoảng 79% |
| từ 3 trở lên | 69 | khoảng 89% |

Tôi đã mong thấy một điểm gãy thật rõ: một con số mà bên dưới toàn sai, bên trên toàn đúng.

Không có.

Tỉ lệ đúng tăng dần theo điểm, và hai nhóm chồng lên nhau ở mọi dải. Ngay cả ở dải cao nhất vẫn còn khoảng một phần mười là lạc đề.

Hai quan sát quyết định lựa chọn cuối cùng:

1. Dưới mốc 2, đoạn top-1 đúng chủ đề khoảng một nửa số lần hoặc ít hơn. Từ mốc 2 trở lên, tỉ lệ này vào khoảng 76% đến 89%. Đây là chỗ gần với một điểm gãy nhất trong dữ liệu tôi có.
2. Dải thấp nhất, từ 0 đến dưới 0,5, **vẫn chứa đáp án thật**, dù ít. Có câu hỏi về cách pha một loại thuốc đạt vỏn vẹn 0,32 điểm mà trả về đúng bảng pha thuốc cần tìm.

Quan sát thứ hai đập thẳng vào cái phản xạ "nâng ngưỡng lên cho chắc" của tôi. Nếu nâng sàn lên 0,5, những đáp án thật đó thành `miss`. Và theo luật chống bịa, agent sẽ nói "chưa có trong tài liệu" về những thứ KB **có**.

Tức là hỏng theo chiều ngược lại. Mà chiều này còn khó phát hiện hơn, vì một lời từ chối thận trọng thì chẳng làm ai giật mình cả.

Cấu hình cuối cùng: **giữ ngưỡng sàn ở 0, thêm ngưỡng tin cậy ở 2.** Dưới 0 thì đoạn bị loại. Từ 0 đến dưới 2 thì model vẫn được đọc, nhưng dưới nhãn `weak`.

Vài con số phụ đáng ghi lại:

- Chỉ riêng việc lọc theo từng đoạn với sàn 0 đã loại khoảng 24% số đoạn từng tới model trong các lượt thật: 297 trên 1.248 đoạn có điểm âm.
- Câu hỏi "thủ đô của nước Úc" đạt +0,004 điểm trên một kho tri thức **y khoa**, vì khớp với một dòng địa chỉ trong một bài báo. Với cấu hình cũ, đó là một `hit` :))) Với cấu hình mới, đó là `weak`.
- Trên bộ 29 câu, sau khi chấm lại theo nội dung thật, có 16 câu lạc đề. Cấu hình cũ gắn nhãn `hit` cho 7 câu trong số đó. Cấu hình mới còn 2.
- Cái giá phải trả: trong 11 câu đúng chủ đề, 2 câu chuyển từ `hit` sang `weak`.

---

## 5. Kết, và thứ mà ngưỡng không chặn được

Tóm lại:

- Điểm rerank là logit, đừng coi nó như xác suất.
- Ngưỡng phải áp cho từng đoạn, không chỉ đoạn đứng đầu.
- Giữa "tìm thấy" và "không có" cần một trạng thái "chưa chắc", và lỗi hạ tầng phải là một trạng thái riêng.
- Ngưỡng phải đo, và đo xong thì cũng đừng mong một đường ranh sạch.

Nhưng... câu chuyện chưa dừng lại ở đó.

Còn 2 câu lạc đề vẫn mang nhãn `hit` sau khi sửa. Tôi nghĩ chúng đáng được kể riêng.

Câu thứ nhất hỏi về liều của một kháng sinh trong điều trị melioidosis. KB không có melioidosis, nhưng có rất nhiều đoạn về chính kháng sinh đó ở các bệnh khác. Câu truy vấn đạt **3,74** điểm, cao hơn phần lớn các `hit` thật.

Reranker không sai theo cách của nó. Đoạn văn đúng là nói về thuốc được hỏi. Nó chỉ không nói về thuốc ấy trong bệnh ấy.

Câu thứ hai thì ngược lại: chủ đề có trong KB, nhưng đoạn đứng đầu lại là kháng sinh cho một bệnh khác, với điểm 2,03, vừa đủ qua ngưỡng tin cậy.

Không có ngưỡng top-1 nào chặn được loại lỗi thứ nhất: câu hỏi về một chủ đề KB không có, nhưng chứa một cái tên mà KB có rất nhiều. Muốn bắt nó thì cần một cơ chế khác, chẳng hạn kiểm tra xem đoạn trích có nhắc đủ các thực thể chính của câu hỏi hay không. Việc đó tôi chưa làm.

::callout{type="warning" title="Đừng chép con số 2 về hệ thống của các bạn"}
Mốc 2 là kết quả hiệu chuẩn cho một model rerank cụ thể, ở một mức lượng tử hoá cụ thể, trên một kho tri thức cụ thể. Model khác, hoặc cùng model ở bản dựng khác, có thể cho logit trên một thang khác. Con số không mang đi được. Quy trình thì mang đi được: dựng hai nhóm câu hỏi, đọc điểm thật, rồi mới chọn ngưỡng.
::

Quay lại với bác thủ thư.

Bác chưa bao giờ lười. Bác luôn mang về những cuốn gần nhất mà bác tìm được. Lỗi nằm ở con dấu, vì nó chỉ có một mặt.

Tôi từng nghĩ chống bịa là việc của model: viết một luật đủ rõ, rồi model sẽ biết lúc nào cần nói "tôi không biết". Sau lần này tôi nghĩ khác đi một chút. Một luật chỉ có tác dụng khi tín hiệu kích hoạt nó có thật. Model chỉ thừa nhận được rằng nó không biết, khi cái tool đứng trước nó chịu thừa nhận điều đó trước.

Sự trung thực của cả hệ thống hoá ra bắt đầu từ một chỗ khá khiêm tốn: một cái tool biết nói "không có", và biết nói "không chắc".
