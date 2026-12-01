# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Khách hàng / đối tác (ưu tiên số 1).** Founder, team lead hoặc tổ chức trong hệ sinh thái Cardano/Web3, hoặc doanh nghiệp nhỏ muốn đưa AI Agent vào vận hành. Họ đến để trả lời một câu hỏi: người này có giải quyết được bài toán của mình không (DApp, Layer 2, SDK, agent, tư vấn kiến trúc), và liên hệ bằng cách nào.
2. **Cộng đồng kỹ thuật.** Dev Cardano/Hydra, Web3 và AI đọc bài phân tích, dùng SDK và công cụ open source. Họ đến từ một bài viết hoặc một repo và ở lại nếu nội dung có chiều sâu.

Nhà tuyển dụng không phải đối tượng chính; trang không cần tối ưu cho việc đọc CV.

## Product Purpose

Trang cá nhân của Phạm Hải (Ania, `aniadev`): vừa là portfolio chứng minh năng lực xây hệ thống production trên Cardano/Hydra và AI Agent, vừa là sổ tay bài viết song ngữ (VI/EN) về bảo mật, giao thức và kỹ thuật. Thành công là khi một khách hàng tiềm năng hiểu trong vài giây Ania làm gì, thấy bằng chứng cụ thể, rồi liên hệ; và khi một dev đọc hết bài viết rồi mở thêm bài khác.

## Positioning

Một người làm cả ba tầng mà ít ai làm cùng lúc: giao thức Layer 2 (Hydra trên Cardano, eUTXO), sản phẩm và SDK chạy thật cho người dùng cuối (HydraOne, hydra-sdk, hexcore), và kiến trúc AI Agent tự chủ (medusa-ai). Xuất phát điểm là kỹ sư Nhiệt - Lạnh (Bách Khoa Hà Nội), chuyển sang phần mềm; làm việc theo lối spec-first: brainstorm, viết spec, rồi mới triển khai, điều phối AI agent như một đội.

## Operating Context

- Khách hàng thường đến từ link LinkedIn, GitHub, Project Catalyst hoặc giới thiệu; dev đến từ link bài viết chia sẻ trên mạng xã hội (cần link card đẹp, đọc tốt trên điện thoại).
- Trang tĩnh trên GitHub Pages, không có server; liên hệ qua email, GitHub, LinkedIn.
- Nội dung song ngữ: chuỗi giao diện qua i18n, dữ liệu hồ sơ qua `app/data/site.ts`, bài viết là file Markdown riêng theo từng ngôn ngữ.

## Capabilities and Constraints

- Nuxt 4 SSR + prerender, Nuxt Content 3, Tailwind v4 cấu hình bằng CSS, i18n `no_prefix` (cookie `ph-lang`), dark mode qua class (cookie `ph-color-mode`). Chi tiết kỹ thuật trong `CLAUDE.md`.
- Không dùng primitive tương tác của reka-ui (dialog/select/popover) vì lỗi SSR.
- Icon Iconify đóng gói cục bộ; không gọi API runtime.
- Các trang hiện có phải giữ: trang chủ, `/writing` (danh sách + bài), `/projects`, `/about`. Các route bài viết hiện có không được đổi đường dẫn.
- MDC component trong bài (`callout`, `figure`, `video`) phải tiếp tục hoạt động.

## Brand Commitments

- Tên hiển thị: Phạm Hải / Hải Phạm; nickname **Ania** được dùng như một phần nhận diện; handle `aniadev`.
- Song ngữ Việt - Anh là cam kết, không phải tính năng phụ.
- Văn bản tiếng Việt viết tự nhiên, không dịch máy; không dùng dấu gạch ngang dài (—), dùng "-".

## Evidence on Hand

- Dự án tiêu biểu theo thứ tự ưu tiên do người dùng xác nhận:
  1. **Hệ Hydra / HydraOne**: HydraOne (App Center cho game và dApp trên Hydra, `hydraone-sdk` công khai trên npm: wallet bridge qua postMessage, CIP-30, adapter React/Vue), `hydra-sdk` (SDK ví Cardano + Hydra L2, Turborepo), `hydra-hexcore` + `hexcore-cli` (điều phối nhiều Hydra Head multi-party), Hydra Hub (Project Catalyst Fund 14), `hydra-benchmark`, `hydra-htlc-demo`, `aiken-htlc-contract`.
  2. **medusa-ai**: nền tảng vận hành đội ngũ tinh gọn với sự hỗ trợ của AI Agent; head daemon tự chủ, kiến trúc Hexagonal + Microkernel, NestJS 11. Repo private: không có link công khai.
  3. **Open source cá nhân**: android-stream-desk (khoảng 100 sao), mdview, prettier-plugin-aiken, codesync, rust-copyfier-tool.
- 16 bài viết trong `content/writing/` (bảo mật, giao thức, AI, kỹ thuật), một số bài là tóm tắt trỏ về bản gốc qua `canonical`.
- Ảnh chân dung thật: người dùng sẽ cung cấp. Chưa có trong repo; không được tạo ảnh giả.
- Câu chuyện chuyển ngành (Nhiệt - Lạnh → phần mềm → blockchain → AI) và cách làm việc spec-first: được phép đưa lên trang.
- Chứng chỉ: kỹ sư Nhiệt - Lạnh (ĐH Bách Khoa Hà Nội), chứng chỉ AI/ML của Google trên Coursera.
- Không có: lời chứng thực khách hàng, logo khách hàng, số liệu doanh thu. Không được bịa. Mốc thời gian kinh nghiệm trong `site.ts` là dữ liệu tạm cần người dùng xác nhận.

## Product Principles

1. **Chứng minh bằng việc đã làm.** Mỗi khẳng định về năng lực đi kèm một dự án, một bài viết hoặc một repo cụ thể.
2. **Hydra trước, rồi đến AI, rồi đến OSS.** Thứ tự ưu tiên này quyết định thứ tự xuất hiện trên trang.
3. **Cá nhân, không chung chung.** Nội dung phải là thứ chỉ Ania mới viết được (câu chuyện, cách làm việc, góc nhìn), không phải mô tả mà bất kỳ dev nào cũng copy được.
4. **Hai ngôn ngữ ngang hàng.** Bản tiếng Việt và tiếng Anh có chất lượng như nhau.
5. **Đọc tốt là một phần của sản phẩm.** Bài viết dài phải dễ đọc trên mọi kích thước màn hình.
