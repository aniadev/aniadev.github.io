// Single source of truth for identity, links, focus areas, and portfolio work.
// Bilingual fields carry { vi, en }; the UI reads the active locale.
// NOTE: experience entries + contact email are seeded from public info - edit to taste.

export type Locale = 'vi' | 'en'
export type LocaleText = Record<Locale, string>

// Absolute origin of the deployed site (user page → root). Used for canonical/og:url/JSON-LD.
export const siteUrl = 'https://aniadev.github.io'

export const author = {
  name: 'Phạm Hải',
  handle: 'aniadev',
  nickname: 'Ania',
  // Vietnamese order, as it is lettered on the home page street sign in both locales.
  streetName: 'Phạm Hải',
  initials: 'PH',
  // Real portrait: drop the file in public/img/ and set the path, e.g. '/img/portrait.webp'.
  // Left undefined, the About page renders without the portrait window (never a fake image).
  portrait: undefined as string | undefined,
  email: 'aniadev.99@gmail.com',
  location: { vi: 'Hà Nội, Việt Nam', en: 'Hà Nội, Vietnam' } as LocaleText,
  role: {
    vi: 'CTO VTechcom, kỹ sư blockchain, nghiên cứu AI Agent',
    en: 'CTO at VTechcom, Blockchain Engineer, AI Agent Researcher',
  } as LocaleText,
}

export type SiteLink = { key: string; label: string; href: string; icon: string; handle: string }

export const links: SiteLink[] = [
  { key: 'github', label: 'GitHub', href: 'https://github.com/aniadev', icon: 'simple-icons:github', handle: '@aniadev' },
  { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/phamhai99/', icon: 'simple-icons:linkedin', handle: 'in/phamhai99' },
  { key: 'email', label: 'Email', href: 'mailto:aniadev.99@gmail.com', icon: 'lucide:mail', handle: 'aniadev.99@gmail.com' },
]

export type FocusArea = { id: string; icon: string; title: LocaleText; body: LocaleText }

export const focusAreas: FocusArea[] = [
  {
    id: 'cardano',
    icon: 'simple-icons:cardano',
    title: { vi: 'Cardano · eUTXO', en: 'Cardano · eUTXO' },
    body: {
      vi: 'Mô hình sổ cái eUTXO và thiết kế validator sao cho trạng thái on-chain luôn tính trước được.',
      en: 'The eUTXO ledger model, validator design, and reasoning about on-chain state deterministically.',
    },
  },
  {
    id: 'hydra',
    icon: 'lucide:layers',
    title: { vi: 'Hydra · Layer 2', en: 'Hydra · Layer 2' },
    body: {
      vi: 'Tăng thông lượng bằng Hydra Head: sharding on-chain, bảng xếp hạng cho hàng chục nghìn người chơi.',
      en: 'Scaling throughput with Hydra Heads: on-chain sharding, leaderboards for tens of thousands of players.',
    },
  },
  {
    id: 'evm',
    icon: 'simple-icons:ethereum',
    title: { vi: 'EVM · DeFi', en: 'EVM · DeFi' },
    body: {
      vi: 'DeFi trên Ethereum: sàn giao dịch, bridge, stake pool và một chain riêng fork từ Ethereum, tự vận hành từ đầu đến cuối.',
      en: 'DeFi on Ethereum: exchanges, bridges, staking pools, and a chain of its own forked from it, run end to end.',
    },
  },
  {
    id: 'frontend',
    icon: 'lucide:layout-panel-left',
    title: { vi: 'Frontend', en: 'Frontend' },
    body: {
      vi: 'Vue, Nuxt, TypeScript. Tôi làm giao diện ví, dashboard và công cụ nội bộ, dễ đọc và chạy ổn khi có tải thật.',
      en: 'Vue, Nuxt, TypeScript. Precise, readable interfaces that hold up under real load, for wallets, dashboards and internal tools.',
    },
  },
  {
    id: 'ai',
    icon: 'lucide:bot',
    title: { vi: 'AI Agent', en: 'AI agents' },
    body: {
      vi: 'Agent tự chủ có persona, bộ nhớ và guardrails, kèm cách tổ chức công việc để nhóm nhỏ và doanh nghiệp dùng được.',
      en: 'Autonomous agents with persona, memory and guardrails, and the operating models that put them to work inside small teams and businesses.',
    },
  },
  {
    id: 'security',
    icon: 'lucide:shield-alert',
    title: { vi: 'Bảo mật', en: 'Security forensics' },
    body: {
      vi: 'Mổ xẻ sự cố sau tấn công: dựng lại dòng tiền, tìm nguyên nhân gốc, rút ra cách phòng tránh.',
      en: 'Post-exploit teardowns: reconstructing fund flow, isolating root cause, extracting defensive lessons.',
    },
  },
]

// Projects are grouped into "lanes" (ngõ) in priority order: Hydra first, then AI, then personal
// open source. Array order inside a lane is the house-number order shown on the site.
export type Lane = 'hydra' | 'ai' | 'oss'

export type Project = {
  name: string
  repo?: string
  href?: string // public source repository; omitted for private work
  site?: string // the product itself: a live site or a package page
  lang: string
  stars?: number
  archived?: boolean
  lane: Lane
  featured?: boolean // shown as a house plate on the home page
  tagline?: LocaleText // one short line for the home page plate
  summary: LocaleText
  tags: string[]
}

export const lanes: { id: Lane; name: LocaleText; note: LocaleText }[] = [
  {
    id: 'hydra',
    name: { vi: 'Ngõ Hydra', en: 'Hydra Lane' },
    note: {
      vi: 'Layer 2 trên Cardano: mạng, SDK, công cụ điều phối và đo hiệu năng.',
      en: 'Layer 2 on Cardano: the network, SDKs, orchestration and benchmarking.',
    },
  },
  {
    id: 'ai',
    name: { vi: 'Ngõ AI Agent', en: 'AI Agent Lane' },
    note: {
      vi: 'Agent tự chủ cho nhóm nhỏ và doanh nghiệp.',
      en: 'Autonomous agents for small teams and businesses.',
    },
  },
  {
    id: 'oss',
    name: { vi: 'Ngõ mã nguồn mở', en: 'Open Source Lane' },
    note: {
      vi: 'Công cụ tôi viết vì chính mình cần, để mở cho ai cần thì dùng.',
      en: 'Personal tools, written because I needed them and left open for anyone.',
    },
  },
]

export const projects: Project[] = [
  {
    name: 'HydraOne',
    repo: 'Vtechcom/hydraone-sdk',
    href: 'https://github.com/Vtechcom/hydraone-sdk',
    site: 'https://hydraone.app/',
    lang: 'TypeScript',
    lane: 'hydra',
    featured: true,
    tagline: {
      vi: 'App Center cho game và dApp trên Hydra L2',
      en: 'An app center for games and dApps on Hydra L2',
    },
    tags: ['Cardano', 'Hydra', 'CIP-30', 'React', 'Vue'],
    summary: {
      vi: 'Nền tảng game và dApp trên mạng Hydra của Cardano. Gói @hydraone-sdk/core nối game chạy trong iframe với App Center qua postMessage (có kiểm tra origin), hỗ trợ ví CIP-30, ký dữ liệu CIP-8, có adapter cho React và Vue/Nuxt.',
      en: 'A games and dApps platform on the Cardano Hydra network. @hydraone-sdk/core bridges games running in an iframe to the App Center over origin-checked postMessage, with CIP-30 wallets, CIP-8 data signing, and React and Vue/Nuxt adapters.',
    },
  },
  {
    name: 'hydra-sdk',
    repo: 'Vtechcom/hydra-sdk',
    href: 'https://github.com/Vtechcom/hydra-sdk',
    lang: 'TypeScript',
    lane: 'hydra',
    featured: true,
    tagline: {
      vi: 'SDK ví Cardano tích hợp Hydra Head',
      en: 'Cardano wallet SDK with Hydra Head built in',
    },
    stars: 7,
    tags: ['Cardano', 'Hydra', 'SDK', 'Turborepo'],
    summary: {
      vi: 'SDK cho ứng dụng ví Cardano, tích hợp sẵn Hydra Layer 2, tổ chức thành monorepo bằng Turborepo.',
      en: 'Comprehensive SDK for Cardano wallet applications with Hydra Layer 2 integration, on a Turborepo monorepo.',
    },
  },
  {
    name: 'hexcore',
    site: 'https://www.npmjs.com/package/@vtechcom/hexcore',
    lang: 'TypeScript',
    lane: 'hydra',
    featured: true,
    tagline: {
      vi: 'Dựng Hydra Head chỉ với một lệnh',
      en: 'Boot a Hydra Head with one command',
    },
    tags: ['Cardano', 'Hydra', 'Docker', 'CLI', 'npm'],
    summary: {
      vi: 'Dựng và vận hành Hydra Head trên Cardano chỉ với một lệnh: control-plane chạy hydra-node trong Docker, kèm web UI trên cùng cổng. Đây là hexcore v2 (@vtechcom/hexcore, đang beta), thay cho hexcore v1 và hexcore-cli.',
      en: 'Boot and operate Hydra Heads on Cardano with one command: a control-plane that runs hydra-node in Docker, with a web UI on the same port. This is hexcore v2 (@vtechcom/hexcore, in beta), replacing hexcore v1 and hexcore-cli.',
    },
  },
  {
    name: 'hydra-benchmark',
    repo: 'Vtechcom/hydra-benchmark',
    href: 'https://github.com/Vtechcom/hydra-benchmark',
    lang: 'TypeScript',
    lane: 'hydra',
    tags: ['Hydra', 'Benchmark', 'Performance'],
    summary: {
      vi: 'Bộ benchmark cho Hydra Head: đo throughput và độ trễ giao dịch khi tải cao.',
      en: 'Benchmark harness for Hydra Heads, measuring transaction throughput and latency under load.',
    },
  },
  {
    name: 'hydra-htlc-demo',
    repo: 'Vtechcom/hydra-htlc-demo',
    href: 'https://github.com/Vtechcom/hydra-htlc-demo',
    lang: 'Vue',
    lane: 'hydra',
    tags: ['Hydra', 'HTLC', 'Aiken', 'Demo'],
    summary: {
      vi: 'Demo trọn luồng Hash Time-Locked Contract trên Hydra, có cả hạ tầng lẫn giao diện client.',
      en: 'End-to-end Hash Time-Locked Contract demo on Hydra, bundling the infrastructure and a client UI.',
    },
  },
  {
    name: 'aiken-htlc-contract',
    repo: 'Vtechcom/aiken-htlc-contract',
    href: 'https://github.com/Vtechcom/aiken-htlc-contract',
    lang: 'Aiken',
    lane: 'hydra',
    tags: ['Aiken', 'Cardano', 'HTLC', 'Smart Contract'],
    summary: {
      vi: 'Smart contract HTLC viết bằng Aiken cho Cardano: giao dịch có điều kiện, khóa bằng time lock và hash lock.',
      en: 'HTLC smart contract in Aiken for Cardano - conditional transfers guarded by a time lock and a hash lock.',
    },
  },
  {
    name: 'cardano-installer',
    repo: 'Vtechcom/cardano-installer',
    href: 'https://github.com/Vtechcom/cardano-installer',
    lang: 'Rust',
    lane: 'hydra',
    tags: ['Rust', 'Cardano', 'Docker', 'Mithril'],
    summary: {
      vi: 'Công cụ Rust khởi tạo và chạy Cardano node bằng Docker, bootstrap từ snapshot Mithril.',
      en: 'Rust utility to initialize and run a Cardano node via Docker, bootstrapped from a Mithril snapshot.',
    },
  },
  {
    name: 'medusa-ai',
    site: 'https://medusa.io.vn/',
    lang: 'TypeScript',
    lane: 'ai',
    featured: true,
    tagline: {
      vi: 'AI agent nhớ từng người, gửi gì cũng chờ duyệt',
      en: 'An AI agent that remembers each person and waits for approval',
    },
    tags: ['AI Agent', 'NestJS', 'Hexagonal', 'Microkernel'],
    summary: {
      vi: 'AI agent có bộ nhớ dài hạn riêng cho từng người, tin nào gửi ra ngoài cũng chờ người duyệt. Ba trợ lý Mizu, Rose, Johny đang chạy beta giới hạn, triển khai được dạng SaaS hoặc on-premise. Phần lõi là head daemon tự chủ, kiến trúc Hexagonal kết hợp Microkernel, viết bằng NestJS 11 và Node 24.',
      en: 'An AI agent with long-term memory kept per person, where every outbound message waits for a human to approve it. Three assistants, Mizu, Rose and Johny, are in limited beta, deployable as SaaS or on-premise. At its core is an autonomous head daemon on a Hexagonal plus Microkernel architecture, built on NestJS 11 and Node 24.',
    },
  },
  {
    name: 'bio-synapse-visual',
    repo: 'aniadev/bio-synapse-visual',
    href: 'https://github.com/aniadev/bio-synapse-visual',
    lang: 'TypeScript',
    lane: 'ai',
    tags: ['Vue 3', 'PixiJS', 'WebGL', 'Neuroscience'],
    summary: {
      vi: 'Mô phỏng truyền tin qua synapse ở cấp phân tử, chạy thời gian thực trên trình duyệt: dòng Ca²⁺, giải phóng túi synapse, khuếch tán, gắn thụ thể và neuron LIF. Có công tắc giữa chế độ Sách giáo khoa và Thực tế, seed tái lập được, dành cho sinh viên y khoa và người tự học.',
      en: 'A real-time, molecular-level simulation of synaptic transmission in the browser: Ca²⁺ influx, vesicle release, diffusion, receptor binding and a LIF neuron. It switches between a Textbook and a Reality mode, with a reproducible seed, for medical students and self-learners.',
    },
  },
  {
    name: 'android-stream-desk',
    repo: 'aniadev/android-stream-desk',
    href: 'https://github.com/aniadev/android-stream-desk',
    lang: 'Vue',
    lane: 'oss',
    stars: 103,
    tags: ['Vue', 'LAN', 'Tooling'],
    summary: {
      vi: 'Macro pad tự host, chỉ chạy trong mạng LAN, biến điện thoại Android thành bàn phím lệnh.',
      en: 'Self-hosted, LAN-only macro pad that turns an Android phone into a programmable command deck.',
    },
  },
  {
    name: 'mdview',
    repo: 'aniadev/mdview',
    href: 'https://github.com/aniadev/mdview',
    lang: 'Vue',
    lane: 'oss',
    tags: ['Tauri', 'Vue 3', 'TypeScript'],
    summary: {
      vi: 'Trình soạn thảo Markdown trên desktop, dựng bằng Tauri, Vue 3 và TypeScript.',
      en: 'Desktop Markdown editor built with Tauri, Vue 3, and TypeScript.',
    },
  },
  {
    name: 'prettier-plugin-aiken',
    repo: 'aniadev/prettier-plugin-aiken',
    href: 'https://github.com/aniadev/prettier-plugin-aiken',
    lang: 'JavaScript',
    lane: 'oss',
    tags: ['Aiken', 'Prettier', 'DX'],
    summary: {
      vi: 'Plugin Prettier định dạng code cho Aiken, ngôn ngữ viết smart contract trên Cardano.',
      en: 'Code-formatter plugin for the Aiken smart-contract language.',
    },
  },
  {
    name: 'codesync',
    repo: 'aniadev/codesync',
    href: 'https://github.com/aniadev/codesync',
    lang: 'Rust',
    lane: 'oss',
    stars: 7,
    tags: ['Rust', 'CLI', 'Git'],
    summary: {
      vi: 'CLI gọn nhẹ quét repo Git trên máy và repo đã clone, khai báo bằng một file JSON.',
      en: 'Lightweight CLI for scanning local and cloned Git repositories from a JSON manifest.',
    },
  },
  {
    name: 'rust-copyfier-tool',
    repo: 'aniadev/rust-copyfier-tool',
    href: 'https://github.com/aniadev/rust-copyfier-tool',
    lang: 'Rust',
    lane: 'oss',
    tags: ['Rust', 'CLI'],
    summary: {
      vi: 'CLI viết bằng Rust để copy nội dung thư mục, bỏ qua được những thư mục không cần như node_modules, .git.',
      en: 'Rust CLI that copies a directory\'s contents and skips the folders you do not want, such as node_modules and .git.',
    },
  },
]

export type Experience = {
  org: string
  role: LocaleText
  period: LocaleText
  detail: LocaleText
}

// Seeded from public signals (GitHub org, repos). Replace periods/details with real CV data.
export const experience: Experience[] = [
  {
    org: 'VTechcom',
    role: { vi: 'CTO', en: 'CTO' },
    period: { vi: '2023 - nay', en: '2023 - now' },
    detail: {
      vi: 'Phụ trách công nghệ: hệ thống on-chain trên Cardano và phần frontend đi kèm (HydraOne, hydra-sdk, hexcore, tích hợp Hydra L2 và sharding, SDK ví). Song song là nghiên cứu AI Agent và Machine Learning.',
      en: 'Heading technology: on-chain systems on Cardano and their frontends (HydraOne, hydra-sdk, hexcore, Hydra L2 integration and sharding, wallet SDKs), alongside research into AI agents and machine learning.',
    },
  },
  {
    org: 'DeFi · EVM',
    role: { vi: 'Kỹ sư Blockchain (EVM)', en: 'Blockchain Engineer (EVM)' },
    period: { vi: '2021 - 2023', en: '2021 - 2023' },
    detail: {
      vi: 'Làm sản phẩm DeFi trên Ethereum gồm sàn giao dịch, bridge, stake pool, cùng một network fork từ Ethereum đưa lên chạy production.',
      en: 'DeFi primitives on Ethereum - exchanges, bridges, staking pools - plus a full network forked from Ethereum and taken to production.',
    },
  },
  {
    org: 'Open source',
    role: { vi: 'Tác giả và người duy trì', en: 'Author & maintainer' },
    period: { vi: '2021 - nay', en: '2021 - now' },
    detail: {
      vi: 'Viết và đóng góp cho hydra-sdk, hexcore, prettier-plugin-aiken cùng nhiều công cụ Rust/Vue cho Cardano, ngoài ra có vài tiện ích cá nhân như codesync.',
      en: 'hydra-sdk, hexcore, codesync, prettier-plugin-aiken, and other Rust/Vue tooling for the Cardano ecosystem.',
    },
  },
]

// The career path told as a walk down one street: each stop is a house in order.
export type JourneyStop = { when: LocaleText; title: LocaleText; body: LocaleText }

export const journey: JourneyStop[] = [
  {
    when: { vi: 'Bách Khoa Hà Nội', en: 'Hanoi University of Science and Technology' },
    title: { vi: 'Kỹ sư Nhiệt - Lạnh', en: 'Thermal and refrigeration engineer' },
    body: {
      vi: 'Tốt nghiệp kỹ sư SHEER-HUST, chuyên ngành Nhiệt điện, lạnh và điều hòa không khí.',
      en: 'Engineering degree from SHEER-HUST, majoring in thermal power, refrigeration and air conditioning.',
    },
  },
  {
    when: { vi: 'Chuyển ngành', en: 'The switch' },
    title: { vi: 'Phần mềm', en: 'Software' },
    body: {
      vi: 'Embedded, IoT, C# WinForms, frontend với Vue, Nuxt, TypeScript, và System Design.',
      en: 'Embedded, IoT, C# WinForms, frontend with Vue, Nuxt and TypeScript, and system design.',
    },
  },
  {
    when: { vi: '2021 - 2023', en: '2021 - 2023' },
    title: { vi: 'DeFi trên EVM', en: 'DeFi on EVM' },
    body: {
      vi: 'Sàn giao dịch, bridge, stake pool và một network fork từ Ethereum, chạy trên production.',
      en: 'Exchanges, bridges, staking pools and a network forked from Ethereum, run in production.',
    },
  },
  {
    when: { vi: '2023 - nay', en: '2023 - now' },
    title: { vi: 'CTO VTechcom', en: 'CTO at VTechcom' },
    body: {
      vi: 'HydraOne, hydra-sdk, hexcore: Layer 2 trên Cardano, từ tầng giao thức lên tới ứng dụng cho người dùng.',
      en: 'HydraOne, hydra-sdk, hexcore: Layer 2 on Cardano, from the protocol up to the apps people use.',
    },
  },
  {
    when: { vi: '2023 - nay, song song', en: '2023 - now, alongside' },
    title: { vi: 'AI Agent · Machine Learning', en: 'AI agents · Machine learning' },
    body: {
      vi: 'Nghiên cứu AI Agent và Machine Learning. Sản phẩm đầu tiên là medusa-ai, AI agent nhớ riêng từng người, đang beta giới hạn.',
      en: 'Research into AI agents and machine learning. The first product is medusa-ai, an AI agent that remembers each person, now in limited beta.',
    },
  },
]

// How the work runs, spec first. Shown on the home page and the About page.
export type MethodStep = { title: LocaleText; body: LocaleText }

export const method: MethodStep[] = [
  {
    title: { vi: 'Brainstorm', en: 'Brainstorm' },
    body: {
      vi: 'Làm rõ bài toán, người dùng và ràng buộc trước khi chọn công nghệ.',
      en: 'Pin down the problem, the users and the constraints before picking any technology.',
    },
  },
  {
    title: { vi: 'Viết spec', en: 'Write the spec' },
    body: {
      vi: 'Ghi rõ phạm vi, kiến trúc và tiêu chí nghiệm thu. Chốt spec xong mới viết dòng code đầu tiên.',
      en: 'Scope, architecture, acceptance criteria. The spec is what everyone agrees on before the first line of code.',
    },
  },
  {
    title: { vi: 'Làm từng phần', en: 'Build part by part' },
    body: {
      vi: 'Chia spec thành từng phần nhỏ, xong phần nào kiểm tra phần đó.',
      en: 'Split the spec into small parts, each one testable on its own.',
    },
  },
  {
    title: { vi: 'Điều phối AI Agent', en: 'Orchestrate AI agents' },
    body: {
      vi: 'Một session điều phối và review, các agent khác code theo spec. Code ra sao thì tôi vẫn là người chịu trách nhiệm.',
      en: 'One session orchestrates and reviews while other agents code against the spec. Whatever the code does, I am the one accountable for it.',
    },
  },
]

export const stack = [
  'TypeScript', 'Vue', 'Nuxt', 'Rust', 'Aiken', 'Cardano', 'Hydra',
  'Solidity', 'EVM', 'Ethereum', 'Node.js', 'PostgreSQL', 'MongoDB',
  'Docker', 'Tailwind CSS', 'LLM Agents', 'RAG', 'Machine Learning',
  'System Design', 'Embedded', 'IoT', 'C#', 'WinForms',
]

export type Credential = {
  name: LocaleText
  issuer: string
  href?: string
  note?: LocaleText
}

// Verified certificates. The Coursera link is a public share URL.
export const credentials: Credential[] = [
  {
    name: { vi: 'Kỹ sư Nhiệt điện, Lạnh và Điều hòa không khí', en: 'Engineer, Thermal Power, Refrigeration and Air Conditioning' },
    issuer: 'SHEER · ĐH Bách Khoa Hà Nội',
    note: {
      vi: 'Tốt nghiệp kỹ sư tại SHEER-HUST, Viện Khoa học & Công nghệ Nhiệt Lạnh (nay là Khoa Năng lượng Nhiệt, Trường Cơ khí), chuyên ngành Nhiệt điện, lạnh và điều hòa không khí.',
      en: 'Engineering degree from SHEER-HUST, the School of Heat Engineering and Refrigeration (now the Faculty of Thermal Energy, School of Mechanical Engineering), majoring in thermal power, refrigeration and air conditioning.',
    },
  },
  {
    name: { vi: 'Chứng chỉ AI & ML của Google', en: 'AI Certificates - Google' },
    issuer: 'Google · Coursera',
    href: 'https://coursera.org/share/72ac2d4d6e3ada494cd0feb771a5f577',
    note: {
      vi: 'Chuỗi khóa học AI/ML của Google trên Coursera.',
      en: 'Google AI/ML course series on Coursera.',
    },
  },
]
