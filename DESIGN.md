---
name: Phạm Hải - aniadev.github.io
description: Một con phố Hà Nội - tường vôi vàng, biển men cobalt, số nhà là dự án.
colors:
  wall: "#dca63e"
  wall-deep: "#c8912c"
  ink: "#231a0c"
  ink-soft: "#4a3513"
  enamel: "#1b3f95"
  enamel-deep: "#142f72"
  enamel-ink: "#f3efe3"
  enamel-soft: "#c9d2ea"
  shutter-plate: "#2f5d4b"
  rust: "#a3261b"
  panel: "#f4f0e6"
  panel-ink: "#231a0c"
  panel-soft: "#6b5a3c"
  panel-line: "#e2d9c4"
  kind-security: "#a3261b"
  kind-protocol: "#2f5d4b"
  kind-engineering: "#1b3f95"
  kind-ai: "#8a5a12"
  kind-note: "#5b4a2e"
  curb: "#231a0c"
  night-wall: "#18130b"
  night-ink: "#ecdfc4"
  night-ink-soft: "#b9a785"
  night-enamel: "#2a4fb0"
  night-panel: "#221b10"
  night-signal: "#8fa6e6"
  thermal-cold: "#1f5fb8"
  thermal-hot: "#c23a28"
  night-thermal-cold: "#4d86e0"
  night-thermal-hot: "#e0624c"
  night-curb: "#0d0a05"
  night-kind-note: "#6a5634"
typography:
  display:
    fontFamily: "Big Shoulders, Be Vietnam Pro, ui-sans-serif, sans-serif"
    fontSize: "clamp(3.2rem, 7vw, 6.5rem)"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "0.015em"
  headline:
    fontFamily: "Big Shoulders, Be Vietnam Pro, ui-sans-serif, sans-serif"
    fontSize: "3.6rem"
    fontWeight: 900
    lineHeight: 1.12
    letterSpacing: "0.02em"
  title:
    fontFamily: "Big Shoulders, Be Vietnam Pro, ui-sans-serif, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "0.03em"
  plate-label:
    fontFamily: "Big Shoulders, Be Vietnam Pro, ui-sans-serif, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.08em"
  lead:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.8rem"
    fontWeight: 500
    lineHeight: 1.32
  body:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.78
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.8rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.02em"
  formula:
    fontFamily: "STIX Two Text, serif"
    fontSize: "1.3-2.4rem"
    fontWeight: 400
    fontStyle: italic
    lineHeight: 1
rounded:
  chip: "5px"
  inset: "0.6rem"
  plate-sm: "0.55rem"
  plate: "0.9rem"
  panel: "1rem"
  plate-hero: "1.1rem"
  plate-field: "1.25rem"
spacing:
  gutter: "1.25rem"
  gutter-md: "2.5rem"
  container: "78rem"
  row: "1.75rem"
  section: "5rem"
  section-md: "7rem"
components:
  button-plate:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.enamel-ink}"
    typography: "{typography.plate-label}"
    rounded: "{rounded.plate}"
    padding: "1.3rem 1.75rem 1.15rem"
  button-plate-green:
    backgroundColor: "{colors.shutter-plate}"
    textColor: "{colors.enamel-ink}"
    rounded: "{rounded.plate}"
  house-number-lg:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.enamel-ink}"
    rounded: "{rounded.plate}"
    size: "6.25rem"
  house-number-md:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.enamel-ink}"
    rounded: "{rounded.plate}"
    size: "4.25rem"
  house-number-sm:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.enamel-ink}"
    rounded: "{rounded.plate-sm}"
    size: "2.6rem"
  house-number-white:
    backgroundColor: "{colors.enamel-ink}"
    textColor: "{colors.enamel}"
    rounded: "{rounded.plate}"
  kind-tag:
    textColor: "{colors.enamel-ink}"
    rounded: "{rounded.plate-sm}"
    padding: "0.28rem 0.7rem 0.24rem"
  filter-chip:
    textColor: "{colors.ink}"
    rounded: "0.5rem"
    padding: "0.38rem 0.8rem 0.3rem"
  filter-chip-on:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.enamel-ink}"
  reading-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.panel-ink}"
    rounded: "{rounded.panel}"
  site-footer:
    backgroundColor: "{colors.curb}"
    textColor: "{colors.night-ink}"
---

# Design System: Phạm Hải - aniadev.github.io

## Overview

**Creative North Star: "Biển số nhà Hà Nội"**

Cả trang là một con phố Hà Nội. Nền là bức tường quét vôi vàng phủ kín màn hình, có hạt vôi mịn và vài mảng loang lớn. Mọi thứ cần gọi tên (tên người, số nhà, hành động chính, nhãn loại bài) được cắt từ một khuôn biển men duy nhất: men cobalt, viền trắng chạy bên trong, đinh tán thép. Đọc dài thì chuyển sang tấm men trắng ngà đặt trên tường. Sự lặp lại của một khuôn biển chính là thước đo của trang.

Mật độ thoáng, nhịp dọc rõ: mỗi khối nội dung là một dãy số nhà chạy theo một trục dọc (dự án, chặng đường, cách làm việc, bài viết). Số nhà mang nghĩa địa chỉ, không phải trang trí: thứ tự ưu tiên dự án, thứ tự chặng, thứ tự đăng bài. Đường dẫn bài viết hiển thị như địa chỉ lồng nhau (số · ngõ · phố).

Dark mode là cùng con phố khi đêm xuống: tường chìm vào bóng tối nâu, biển men vẫn sáng, chỉ có một nguồn sáng là ngọn đèn đường mờ phía trên biển tên phố. Không glow, không viền phát sáng.

**Key Characteristics:**
- Tường vôi vàng phủ toàn trang, có texture hạt và mảng loang từ chính sắc tố của tường.
- Một khuôn biển men duy nhất (viền trắng trong, đinh tán) cho tên phố, số nhà, nút, nhãn loại bài và các khối nhấn.
- Chữ biển Big Shoulders in hoa; chữ đọc Be Vietnam Pro; địa chỉ, ngày tháng, số liệu bằng JetBrains Mono.
- Biển treo trên đinh tán: lắc nhẹ khi hover/focus, treo lên một lần theo thứ tự số nhà khi tải trang.
- Đọc dài trên tấm men trắng ngà; đêm là phố tối với một ngọn đèn.

## Colors

Bảng màu lấy từ vật liệu của phố: vôi vàng, men cobalt, men trắng, cửa chớp xanh, mực nâu đen. Không có màu xám trung tính; chữ phụ luôn pha từ sắc tố của tường hoặc của biển.

### Primary
- **Men cobalt** (enamel): màu của mọi biển men - biển tên phố, số nhà, nút liên hệ, khối "cách làm việc", chip lọc đang bật, liên kết trong bài, dấu đầu dòng của danh sách trong bài, màu bôi chọn văn bản. Ban đêm sáng lên thành night-enamel; liên kết trên tấm đọc đổi sang night-signal để giữ độ tương phản.
- **Cobalt sâu** (enamel-deep): mặt men trong bóng, dùng cho các chuyển sắc của biển.

### Secondary
- **Men xanh cửa chớp** (shutter-plate): biển phụ. Dùng cho số nhà của chặng cuối (AI Agent) và khối liên hệ cuối trang chủ. Giữ tông sâu cả ban đêm để chữ men trắng đủ tương phản.

### Tertiary
- **Men đỏ** (rust): chỉ dùng cho biển liên quan bảo mật (kind-security) và trạng thái nguy hiểm.
- **Năm màu men loại bài** (kind-security, kind-protocol, kind-engineering, kind-ai, kind-note): màu nền của nhãn loại bài, của chip lọc đang bật và của nhãn trong callout. Men ghi chú (kind-note) là màu mực của tường nung thành men, ban đêm sáng lên thành night-kind-note; loại nào cũng có men riêng, không có nhãn xám. Đây là màu biển nhỏ, không bao giờ là màu nền của một vùng lớn.

### Neutral
- **Vôi vàng Hà Nội** (wall): nền toàn trang và thanh header (94% đục, có texture).
- **Vôi trong bóng** (wall-deep): khung cửa sổ ảnh chân dung, rãnh thanh cuộn.
- **Mực nâu đen** (ink): chữ viết trên tường, gạch chân điều hướng đang chọn, viền focus.
- **Mực nhạt** (ink-soft): chữ phụ trên tường, mô tả, ngày tháng, breadcrumb.
- **Chữ men trắng** (enamel-ink) và **chữ men phụ** (enamel-soft): chữ trên biển cobalt và xanh.
- **Men trắng ngà** (panel), panel-ink, panel-soft, panel-line: tấm đọc bài, danh sách bài, kinh nghiệm; đường kẻ trong bảng, code block, blockquote.
- **Lề đường** (curb, night-curb): dải footer, chỗ tối nhất của phố.

### Named Rules
**The One Template Rule.** Mọi biển trên phố cắt từ một khuôn: nền men, viền trắng chạy bên trong cách mép 3.5-9px, góc bo theo cỡ biển, đinh tán thép. Một vùng cobalt lớn chỉ được xuất hiện khi nó là một biển đầy đủ (viền trong và đinh tán).

**The Pigment Rule.** Chữ phụ và đường kẻ pha từ mực của tường (rgba của ink) hoặc từ men, không dùng xám trung tính.

**The One Lamp Rule.** Ban đêm có đúng một nguồn sáng: một vệt radial ấm mờ (độ đục khoảng 7.5%) ở góc trên trái, phía trên biển tên phố. Không glow quanh biển, không viền phát sáng.

## Typography

**Display Font:** Big Shoulders (với Be Vietnam Pro, sans-serif)
**Body Font:** Be Vietnam Pro (với ui-sans-serif, system-ui)
**Label/Mono Font:** JetBrains Mono (với ui-monospace, SF Mono, Menlo)
**Formula Font:** STIX Two Text italic (với serif), chỉ dùng cho lớp công thức nhiệt mờ phía sau trang Giới thiệu.

**Character:** Big Shoulders là chữ kẻ biển: hẹp, đậm, in hoa, tracking rộng, đọc được từ xa. Be Vietnam Pro mang giọng đọc tiếng Việt đầy đủ dấu, mềm và rõ. JetBrains Mono chỉ dùng cho thứ có tính địa chỉ: email, ngày, số phút đọc, handle, tag kỹ thuật, code.

### Hierarchy
- **Display** (900, clamp 3.2-6.5rem, line-height 0.86, in hoa): tên trên biển tên phố của trang chủ. Biển tên phố trang con dùng 2.4-4.25rem, line-height 0.9. Chữ loại phố ("Phố" / "St.") đặt ngay trong heading, nhỏ 0.36em, tracking 0.26em.
- **Headline** (900, 2.5-3.6rem, line-height 1.12, tracking 0.02-0.03em, in hoa): tiêu đề section trên tường và trên biển lớn.
- **Title** (800, 1.5-2.4rem, line-height 1.12 khi có thể xuống dòng, 1 cho tên một dòng, in hoa): tên dự án, tên chặng, bước làm việc, tên số nhà ở hero. Tiêu đề bài viết giữ chữ thường để đọc trọn câu: H1 bài 900 với line-height 1.12, tiêu đề trong danh sách bài 800 với line-height 1.15.
- **Lead** (500, 1.35-1.8rem, line-height 1.32): câu giới thiệu trên tường, tối đa khoảng 31ch.
- **Body** (400, 1.0625rem, line-height 1.78): văn bản bài viết trên tấm đọc, tối đa 44rem. Mô tả trên tường dùng 0.95-1.1rem, leading-relaxed, 46-64ch.
- **Plate label** (800, 0.82-1.35rem, tracking 0.06-0.08em, in hoa): nút, điều hướng, nhãn loại bài, chip lọc, liên kết hành động trên tường.
- **Mono** (400, 0.68-0.82rem, tracking 0.02em): breadcrumb địa chỉ, ngày, số phút đọc, handle, tag dự án.

### Named Rules
**The Diacritic Clearance Rule.** Heading Big Shoulders nào có thể xuống dòng thì line-height không thấp hơn 1.12 (tiêu đề bài trong danh sách 1.15) để dấu tiếng Việt không chạm dòng trên. Line-height dưới 1 chỉ dành cho tên trên biển tên phố, nơi tên được giữ trên một dòng. Cụm từ không được tách dòng thì nối bằng khoảng trắng không ngắt (non-breaking space) ngay trong nội dung.

**The Plate Lettering Rule.** Chữ in hoa Big Shoulders chỉ dành cho thứ được "kẻ biển": tên, tiêu đề, nhãn, hành động. Đoạn văn không bao giờ in hoa.

**The Mono Is An Address Rule.** JetBrains Mono chỉ dùng cho địa chỉ, ngày, con số, handle và code. Không dùng mono làm giọng trang trí cho tiêu đề hay đoạn văn.

**The No Eyebrow Rule.** Không đặt nhãn nhỏ in hoa phía trên heading. Phần phụ của tên (như "Phố") nằm trong chính heading, cỡ nhỏ hơn. Breadcrumb địa chỉ trên tiêu đề bài là điều hướng có liên kết, không phải nhãn trang trí.

## Layout

Cột giữa tối đa 78rem, gutter 1.25rem trên mobile và 2.5rem từ 768px. Từ breakpoint lg (1024px) layout dùng lưới 12 cột: hero chia 7/5 (biển tên phố và câu giới thiệu bên trái, bốn biển số nhà bên phải), các section chặng đường chia 5/7 với tiêu đề sticky bên trái. Hero chiếm gần đủ một màn hình (100svh trừ header 4rem).

Nhịp dọc: section cách nhau 5rem trên mobile, 7rem từ md. Mỗi dãy số nhà là lưới hai cột `auto / 1fr`: số nhà ở cột trái làm một trục dọc duy nhất cho cả khối (trên trang chủ, chặng đường trên tường và các bước làm việc trong biển cobalt lớn đều chạy trên trục này), nội dung bên phải; các hàng cách nhau bằng đường kẻ hairline và padding dọc khoảng 1.75-2.25rem. Trang dự án thêm cột thứ ba 15rem cho metadata ở lg.

Bài viết: header trên tường tối đa 56rem, thân bài trên tấm đọc với mục lục 15rem sticky bên phải từ lg. Trên mobile tấm đọc tràn ra mép (lề âm 1.25rem).

Mobile: mọi lưới về một cột; biển tên phố trên cùng, câu giới thiệu, nút, rồi dãy số nhà. Số nhà lg thu từ 6.25rem về 4.75rem dưới 640px.

## Elevation & Depth

Độ sâu đến từ vật liệu, không từ tầng giao diện. Biển men là thép tráng men treo trên tường: có ánh sáng mảnh ở mép trên, mép dưới tối hơn, và một bóng đổ ngắn xuống tường. Tấm đọc nằm sát tường hơn, bóng mềm và rộng. Tường thì phẳng, độ sâu duy nhất của tường là texture vôi.

### Shadow Vocabulary
- **Biển men** (`inset 0 1px 0 rgba(255,255,255,.22), inset 0 -2px 0 rgba(0,0,0,.22), 0 2px 2px -1px rgba(30,18,2,.35), 0 14px 24px -14px rgba(30,18,2,.6)`): mọi biển. Kèm lớp chuyển sắc men từ sáng 9% ở trên xuống tối 8% ở dưới.
- **Biển men ban đêm** (`inset 0 1px 0 rgba(255,255,255,.2), inset 0 -2px 0 rgba(0,0,0,.3), 0 0 0 1px rgba(0,0,0,.4), 0 16px 28px -16px rgba(0,0,0,.9)`).
- **Tấm đọc** (`inset 0 1px 0 rgba(255,255,255,.6), 0 2px 2px -1px rgba(30,18,2,.18), 0 22px 40px -28px rgba(30,18,2,.55)`).
- **Đinh tán** (`0 1px 1px rgba(0,0,0,.45)`): đầu đinh thép 8px, gradient tròn từ #f1f3f6 qua #a9b0bb tới #6d7480.

### Named Rules
**The Hung Plate Rule.** Bóng đổ luôn rơi thẳng xuống tường từ một vật được treo; không có bóng lệch cứng (offset shadow) và không có card nổi lơ lửng.

## Shapes

Góc bo mềm theo cỡ biển: biển nhỏ 0.55rem, biển chuẩn 0.9rem, biển tên phố hero 1.1rem, biển khối lớn 1.25rem, tấm đọc 1rem. Viền trắng bên trong luôn bo theo góc ngoài trừ đi khoảng cách viền, dày 1-2px, đi bằng `currentColor` nên tự đổi màu theo chữ của biển. Số nhà là hình vuông. Biển tên phố nghiêng nhẹ -1deg. Phần tử nhỏ trên tường hoặc tấm đọc (tag dự án, inline code, nút đổi ngôn ngữ) bo 4-6px. Đường kẻ phân cách là đường ngang mảnh (hairline), dưới heading làn dự án là đường ngang 2px màu mực 70%.

## Components

### Biển men (plate)
Khuôn chung cho mọi biển. Nền men cobalt (hoặc xanh cửa chớp, men đỏ, men trắng), chữ men trắng, viền trắng bên trong, bóng "Biển men". Biến thể tông: xanh (green) cho biển phụ, trắng (white, chữ cobalt) khi biển đặt trên nền cobalt, đỏ (rust) cho bảo mật.

### Biển tên phố (StreetSign)
Tiêu đề H1 của mọi trang chính. Hai đinh tán hai bên giữa biển, nghiêng -1deg. Bản hero: tên 900 in hoa, dòng phụ (nickname · Hà Nội) tracking 0.24em màu enamel-soft. Tiếng Việt đặt "Phố" trước tên, tiếng Anh đặt "St." sau tên.

### Số nhà (HouseNumber)
Biển vuông, một đinh tán ở giữa mép trên, số hai chữ số (01, 02...) chữ 900, tabular. Ba cỡ: lg 6.25rem (hero), md 4.25rem (dãy chặng, dự án), sm 2.6rem (danh sách bài, header, trang giới thiệu). Số luôn mang nghĩa thứ tự; trang lỗi dùng mã lỗi làm số nhà, kết quả rỗng dùng "?".

### Buttons
- **Shape:** biển men chuẩn (0.9rem).
- **Primary:** biển cobalt với plate label 1.2-1.35rem, kèm icon mũi tên lucide; dùng cho "Liên hệ làm việc", liên kết liên hệ ở trang giới thiệu, nút quay về ở trang lỗi.
- **Hover / Focus:** nâng lên 2px (0.25s, cubic-bezier(0.22, 1, 0.36, 1)), ấn xuống 1px khi active. Focus là viền 3px màu `--ring` cách 3px; trên biển lớn `--ring` đổi thành men trắng.
- **Liên kết tường (wall-link):** hành động phụ trên tường, plate label in hoa, gạch chân 2px màu mực 35%, đậm lên khi hover.

### Chips
- **Nhãn loại bài (KindTag):** biển nhỏ nền màu men của loại bài, chữ plate label 0.82rem, viền trong 1px.
- **Chip lọc:** viền 1.5px màu mực 40%, bo 0.5rem, plate label 0.95rem. Đang bật: nền men của loại bài (hoặc cobalt cho "Tất cả"), chữ men trắng.
- **Tag dự án / stack:** viền mảnh, bo 5-6px, chữ mono 0.74-0.8rem.

### Cards / Containers
- **Tấm đọc (panel):** nền men trắng ngà, bo 1rem, bóng "Tấm đọc". Chứa danh sách bài, kinh nghiệm, thân bài. Hàng bên trong ngăn bằng panel-line.
- **Biển khối lớn:** khối "cách làm việc" (cobalt) và khối liên hệ (xanh) là biển đầy đủ: bo 1.25rem, viền trong 9px, bốn đinh tán ở bốn góc cách mép 22px.
- **Callout (MDC):** hộp tông nhạt 6% màu men của loại, viền đủ bốn cạnh 1.5px màu men 45%, bo 0.7rem; nhãn là biển nhỏ có icon lucide.

### Inputs / Fields
- **Ô tìm kiếm:** không nền, chỉ đường gạch dưới 2px màu mực 45% và icon tìm kiếm; đậm lên màu mực khi focus-within.

### Navigation
- **Header:** sticky, cao 4rem, nền tường 94% có texture, đường hairline phía dưới. Bên trái là số nhà "A" cỡ sm kèm tên và handle mono. Liên kết điều hướng là plate label 1-1.15rem màu ink-soft; trang đang mở có gạch chân 3px màu mực, hover gạch chân mực 30%. Bộ đổi ngôn ngữ mono, mục đang chọn là ô mực đặc chữ tường. Nút đổi giao diện là icon lucide mặt trăng/mặt trời.
- **Breadcrumb địa chỉ (Address):** dòng mono 0.8rem trên tiêu đề bài, các phần ngăn bằng "·", phần cha là wall-link.
- **Footer (lề đường):** dải nền curb, chữ night-ink, câu kết lớn plate label, email mono, liên kết gạch chân 35%.

### Hàng bài viết (PostRow)
Một ngôi nhà trên phố bài viết: số nhà sm là số thứ tự đăng bài cố định, tiêu đề Big Shoulders chữ thường, tóm tắt, rồi dòng metadata mono (nhãn loại bài, ngày, phút đọc, mã ngôn ngữ nếu khác ngôn ngữ đang chọn). Số nhà của bài cố định theo thứ tự đăng (bài cũ nhất là 01) và giống nhau ở cả hai ngôn ngữ, nên một bài giữ một địa chỉ dù danh sách đang lọc hay đang hiển thị ngôn ngữ nào. Hover: nền tường pha 9%, tiêu đề hiện gạch chân cobalt.

### Chuyển động: treo và lắc
- **Treo (hang):** khi tải trang, bốn biển số nhà ở hero dao động tắt dần từ -6deg về 0 trong 1.15s, lệch nhau 90ms theo thứ tự số nhà, tâm xoay ở đinh tán (50% 0.6rem). Nội dung hiện từ khung hình đầu; chỉ góc nghiêng thay đổi.
- **Lắc (swing):** khi hover/focus một mục có số nhà, biển lắc 3deg, -1.8deg, 0.7deg rồi đứng yên trong 0.8s.
- `prefers-reduced-motion` tắt cả hai.

### Phòng mô phỏng (ThermalBackdrop, trang chủ và trang Giới thiệu)
- Nền trang Giới thiệu là một căn phòng mô phỏng kiểu CFD, nằm sau nội dung và trên tường: lưới stable-fluids thô (112 ô theo chiều ngang), máy lạnh thổi khí lạnh từ góc trên phải, nguồn nhiệt sát sàn bên trái, khí nóng bốc lên nhờ lực đẩy nổi. Con trỏ khuấy dòng khí và mang theo chút hơi ấm.
- Nhiệt độ vẽ thành trường màu `thermal-cold` / `thermal-hot` (ban đêm dùng biến thể `night-`), làm mờ 18px. Hạt đánh dấu vẽ đường dòng ngắn theo trường vận tốc, tô màu theo nhiệt độ tại chỗ.
- Công thức nhiệt (Fourier, Navier-Stokes, Nu, Re, Pr, Gr, COP, Clausius...) đặt bằng STIX Two Text italic, độ mờ 0.12-0.14, blur 1.4px, trôi chậm và nghiêng nhẹ theo con trỏ (GSAP).
- Panel và biển che hẳn lớp mô phỏng; chữ trên tường vẫn đọc được vì trường màu có alpha thấp. `prefers-reduced-motion`: giải một lần, vẽ thành ảnh tĩnh, không chạy vòng lặp.
- Nhiệt kế đi theo cân bằng năng lượng của cả phòng (`useThermalRoom`): C·dT/dt = Q̇ sưởi + Q̇ người + Q̇ quạt + (UA + ṁcₚ)(T ngoài − T) − Q̇ lạnh, với C = 220 kJ/K, UA = 120 W/K, cửa sổ mở thêm ṁcₚ = 60 W/K, ngoài trời 30°C, lò sưởi 1.5 kW, một người 100 W, mô-tơ quạt 20 W mỗi mức, máy lạnh inverter 3.5 kW có bộ điều nhiệt PI (Kp = 1500 W/K, Tᵢ = 600 s). Thời gian mô phỏng nhanh gấp 120 lần. Trường màu lệch toàn phòng theo nhiệt độ này; luồng máy lạnh chỉ lạnh khi bộ điều nhiệt đang làm lạnh, gió cửa sổ ấm hay mát tùy dấu của T ngoài − T. Trạng thái phòng dùng chung giữa hai trang.
- Dòng khí chạy chậm (bước thời gian 0.55). Hai bên màn hình là thiết bị điều khiển phòng (ThermalControls): bên trái lò sưởi và cửa sổ (khí nóng bên ngoài thổi vào theo từng đợt), bên phải nhiệt kế đọc nhiệt độ trung bình của phòng, máy lạnh (bật/tắt, chỉnh 16-30°C) và quạt (tắt, mức 1-3). Mỗi thiết bị là một biển nhỏ: tắt thì chỉ còn viền trên tường, bật thì thành biển men đúng màu (lò sưởi đỏ, cửa sổ nâu vàng, máy lạnh cobalt, quạt xanh lá). Từ 1440px trở lên, thiết bị nằm thành hai cột ở lề; hẹp hơn thì gom thành một thanh nhỏ ở đáy màn hình.

## Do's and Don'ts

### Do:
- **Do** cắt mọi biển mới từ khuôn biển men: nền men, viền trắng bên trong, đinh tán, bóng "Biển men".
- **Do** dùng số nhà cho mọi dãy có thứ tự (dự án theo ưu tiên Hydra > medusa-ai > OSS, chặng đường, bước làm việc, bài viết theo thứ tự đăng với bài cũ nhất là 01).
- **Do** giữ line-height từ 1.12 cho heading có thể xuống dòng và nối cụm từ bằng khoảng trắng không ngắt.
- **Do** đặt văn bản đọc dài lên tấm men trắng ngà, tối đa 44rem, line-height 1.78.
- **Do** giữ chữ phụ pha từ mực của tường hoặc từ men (ink-soft, panel-soft, enamel-soft).
- **Do** cho biển treo và lắc quanh đinh tán (tâm xoay 50% 0.6rem) và tắt chuyển động khi người dùng chọn giảm chuyển động.
- **Do** giữ ban đêm có một nguồn sáng duy nhất và giữ men loại bài ở tông sâu để chữ trắng đủ tương phản.

### Don't:
- **Don't** đặt nhãn nhỏ in hoa (eyebrow, kicker) phía trên heading.
- **Don't** dùng thanh màu một bên (border-left hoặc border-right có màu nhấn) cho card, callout hay trích dẫn; hộp có viền thì viền đủ bốn cạnh.
- **Don't** tô một vùng section bằng cobalt nếu nó không phải một biển đầy đủ có viền trong và đinh tán.
- **Don't** dùng màu xám trung tính, glow, hay bóng lệch cứng.
- **Don't** dùng JetBrains Mono làm giọng trang trí cho tiêu đề hay đoạn văn.
- **Don't** dùng mẫu hero tối với lưới thẻ dự án.
