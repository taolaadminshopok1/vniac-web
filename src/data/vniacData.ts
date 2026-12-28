export const RELEASES_URL =
  'https://github.com/taolaadminshopok1/VNIAC-PLUGIN/releases';

export const PRODUCT_VERSION = 'v2.2.0';
export const PRODUCT_TAG = 'v2.2.0 Native Rust/JNI Core';
export const PLATFORM_LABEL = 'Java 21+ | Paper, Purpur, Folia 1.20–1.21.11+';
export const OS_TARGETS = 'Linux x64 / ARM64 • Windows x64';

export interface CombatStep {
  id: 'aim' | 'crystal' | 'mace' | 'reach' | 'click';
  index: number;
  switchLabel: string;
  code: string;
  badge: string;
  title: string;
  summary: string;
  highlights: string[];
  telemetry: { label: string; value: string; tone?: 'neutral' | 'crimson' | 'ok' }[];
  knobTargets: [number, number, number]; // GCD, SPRT, PING normalized -1..1
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const COMBAT_STEPS: CombatStep[] = [
  {
    id: 'aim',
    index: 0,
    switchLabel: 'AIM',
    code: 'AimA–D',
    badge: '01 / 05',
    title: 'AimA–D — Phân Tích Quỹ Đạo Ngắm 64-Tick',
    summary:
      'Ngữ cảnh combat Zero-GC 64 tick khóa độ nhạy theo Euclidean GCD, theo dõi đảo chiều strafe, bắt smoother và các cú snap-revert của silent-aim.',
    highlights: [
      '64-tick Zero-GC combat context',
      'Euclidean GCD sensitivity lock',
      'Strafe-reversal tracking & silent-aim snap-revert',
    ],
    telemetry: [
      { label: 'GCD LOCK', value: '0.0082°', tone: 'neutral' },
      { label: 'TICK CTX', value: '64T / 0 GC', tone: 'ok' },
      { label: 'SNAP-REV', value: 'FLAG', tone: 'crimson' },
    ],
    knobTargets: [0.65, 0.25, -0.3],
    cameraPos: [0.2, 2.25, 4.95],
    cameraTarget: [0, 0.08, 0],
  },
  {
    id: 'crystal',
    index: 1,
    switchLabel: 'CRYSTAL',
    code: 'CrystalAuraA',
    badge: '02 / 05',
    title: 'CrystalAuraA — Chống Tự Động Nổ Crystal',
    summary:
      'Đo thời gian spawn-to-attack có bù ping thực tế, kiểm tra tỷ lệ empty-swing và độ biến thiên nhịp chuyển slot đặt–phá trên hotbar.',
    highlights: [
      'Ping-compensated spawn-to-attack timer',
      'Empty-swing ratio monitoring',
      'Hotbar place–break cadence variance',
    ],
    telemetry: [
      { label: 'SPAWN->HIT', value: '18ms COMP', tone: 'ok' },
      { label: 'EMPTY SWING', value: '0.04 RATIO', tone: 'neutral' },
      { label: 'CADENCE σ', value: 'LOW / FLAG', tone: 'crimson' },
    ],
    knobTargets: [-0.25, 0.55, 0.72],
    cameraPos: [-0.85, 2.1, 4.7],
    cameraTarget: [-0.15, 0.12, 0],
  },
  {
    id: 'mace',
    index: 2,
    switchLabel: 'MACE',
    code: 'MaceSwapA',
    badge: '03 / 05',
    title: 'MaceSwapA — Giám Sát Đập Chùy 1.21+',
    summary:
      'Bắt chính xác hành vi auto-swap chùy khi rơi tự do ở phiên bản 1.21+ bằng phân tích nhịp chuyển vũ khí fall-smash và phương sai thời gian.',
    highlights: [
      '1.21+ fall-smash swap cadence analysis',
      'Timing variance detection giữa các cú rơi',
      'Miễn trừ người chơi tay thuần đổi slot tự nhiên',
    ],
    telemetry: [
      { label: 'VERSION', value: 'MC 1.21+', tone: 'neutral' },
      { label: 'FALL-SWAP', value: '0.8ms Δ', tone: 'crimson' },
      { label: 'SPRT LLR', value: 'PASS/WATCH', tone: 'ok' },
    ],
    knobTargets: [0.1, 0.78, 0.12],
    cameraPos: [0.95, 2.0, 4.65],
    cameraTarget: [0.12, 0.1, 0],
  },
  {
    id: 'reach',
    index: 3,
    switchLabel: 'REACH',
    code: 'ReachA / HitboxA / WallHitA',
    badge: '04 / 05',
    title: 'ReachA / HitboxA / WallHitA — Raycast Tầm Đánh & Xuyên Tường',
    summary:
      'Phát hiện 2 tầng blatant và ghost với nội suy độ cao mắt crouch/stand 2-tick, kết hợp kiểm tra vật cản wall occlusion chống đánh xuyên khối.',
    highlights: [
      'Dual-tier blatant / ghost detection',
      '2-tick crouch / stand eye-height pose interpolation',
      'Wall occlusion raycast check',
    ],
    telemetry: [
      { label: 'EYE INTERP', value: '2-TICK POSE', tone: 'ok' },
      { label: 'MAX REACH', value: '3.00b LIM', tone: 'neutral' },
      { label: 'OCCLUSION', value: 'BLOCKED', tone: 'crimson' },
    ],
    knobTargets: [-0.55, 0.4, 0.55],
    cameraPos: [0.05, 1.55, 4.45],
    cameraTarget: [0, 0.22, 0.1],
  },
  {
    id: 'click',
    index: 4,
    switchLabel: 'CLICK',
    code: 'AutoClickerA / TriggerBotA / AutoTotemA / BadCombatA',
    badge: '05 / 05',
    title: 'AutoClickerA / TriggerBotA / AutoTotemA / BadCombatA',
    summary:
      'Phát hiện phân bố RNG đều/tam giác (uniform/triangular) nhưng miễn trừ thông minh Butterfly/Drag click. Kèm lớp bảo vệ offhand totem và shield-attack.',
    highlights: [
      'Uniform & triangular RNG pattern detection',
      'Smart Butterfly / Drag click exemptions',
      'Offhand totem swap & shield-attack guards',
    ],
    telemetry: [
      { label: 'BUTTERFLY', value: 'EXEMPT', tone: 'ok' },
      { label: 'RNG SHAPE', value: 'UNIFORM', tone: 'crimson' },
      { label: 'TOTEM/SHLD', value: 'GUARDED', tone: 'ok' },
    ],
    knobTargets: [0.42, -0.35, 0.4],
    cameraPos: [-0.45, 2.35, 5.05],
    cameraTarget: [0.05, 0.0, 0.15],
  },
];

export interface NativeStep {
  id: 'exploded' | 'sprt' | 'multios' | 'obf' | 'doctor';
  index: number;
  badge: string;
  code: string;
  title: string;
  summary: string;
  stat: string;
  statLabel: string;
  highlights: string[];
  faderValue: number; // 0..1 corresponding to 1X..4X
  explodeAmount: number; // 0 closed .. 1 full exploded
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const NATIVE_STEPS: NativeStep[] = [
  {
    id: 'exploded',
    index: 0,
    badge: '01 / 05',
    code: 'ARCHITECTURE',
    title: '5 Lớp Phần Cứng — Lõi #![no_std] Rust/JNI',
    summary:
      'Tách lớp kiến trúc thực thi: vỏ giáp ngoài tích hợp SPRT fader, backplane PacketEvents Zero-GC, bo mạch PCB với die Rust #![no_std] ~80.2 KB, tản nhiệt đồng kèm quạt 3-OS và khung nguồn sau.',
    stat: '5 LAYERS',
    statLabel: 'EXPLODED STACK',
    highlights: [
      'Zero-GC hot path qua PacketEvents bus',
      'Silicon die Rust #![no_std] / JNI ~80.2 KB',
      'Khung tản nhiệt Linux x64 / ARM64 • Windows x64',
    ],
    faderValue: 0.45,
    explodeAmount: 1,
    cameraPos: [3.35, 1.55, 4.95],
    cameraTarget: [0, 0.05, 0],
  },
  {
    id: 'sprt',
    index: 1,
    badge: '02 / 05',
    code: 'SPRT FADER',
    title: 'Bộ Điều Chỉnh SPRT (1X → 4X)',
    summary:
      'Thanh gạt thống kê SPRT (Sequential Probability Ratio Test) cho phép tinh chỉnh độ nhạy giữa giảm tối đa báo nhầm và tốc độ bắt quyết đoán trên từng máy chủ PvP.',
    stat: '1X -> 4X',
    statLabel: 'STATISTICAL ENGINE',
    highlights: [
      'Log-likelihood ratio cộng dồn theo bằng chứng',
      'Cân bằng latency flag và tỷ lệ false-flag thấp',
      'Áp dụng nóng tức thì qua /vniac reload',
    ],
    faderValue: 0.92,
    explodeAmount: 0,
    cameraPos: [-0.85, 0.72, 2.55],
    cameraTarget: [-0.25, -0.34, 0.35],
  },
  {
    id: 'multios',
    index: 2,
    badge: '03 / 05',
    code: '3-OS EMBEDDED',
    title: 'Binary Đa Hệ Điều Hành 80.2 KB Trong 1 JAR',
    summary:
      'Không cần cài Rust hay biên dịch thủ công. Một file JAR duy nhất nhúng sẵn 3 thư viện native Linux x64, Linux ARM64 và Windows x64, tự nạp đúng kiến trúc khi khởi động.',
    stat: '80.2 KB',
    statLabel: 'SINGLE JAR CORE',
    highlights: [
      'Linux x64 / Linux ARM64 / Windows x64 tích hợp sẵn',
      'Zero Rust toolchain setup cho chủ server',
      'Tối ưu không phụ thuộc stdlib cồng kềnh (#![no_std])',
    ],
    faderValue: 0.62,
    explodeAmount: 0.38,
    cameraPos: [2.25, 0.68, 3.65],
    cameraTarget: [0.05, 0.02, -0.15],
  },
  {
    id: 'obf',
    index: 3,
    badge: '04 / 05',
    code: 'LAYER 7 OBF',
    title: 'Bảo Mật Layer 7 & RegisterNatives Độc Lập',
    summary:
      'Ánh xạ hàm chỉ qua RegisterNatives, lược bỏ symbol nhạy cảm, bảo vệ chống can thiệp (anti-tamper) và không để lộ đường fallback sang Java.',
    stat: 'L7 OBF',
    statLabel: 'INTEGRITY LOCK',
    highlights: [
      'RegisterNatives only — ẩn hoàn toàn tên export JNI',
      'Stripped binary symbols & anti-tamper guard',
      'Zero Java fallback leaks khi gặp lỗi giả mạo',
    ],
    faderValue: 0.3,
    explodeAmount: 0,
    cameraPos: [0.75, 0.65, 3.25],
    cameraTarget: [0.08, 0.14, 0.25],
  },
  {
    id: 'doctor',
    index: 4,
    badge: '05 / 05',
    code: '/vniac doctor',
    title: 'Tự Đồng Tồn Tại & Chẩn Đoán Trực Tiếp',
    summary:
      'VelocityA mặc định TẮT và tự động vô hiệu hóa khi phát hiện GrimAC, Polar, Intave, Matrix hoặc Vulcan. Kiểm tra toàn bộ môi trường native bằng /vniac doctor.',
    stat: 'OK',
    statLabel: 'AUTO-COEXISTENCE',
    highlights: [
      'VelocityA: default-OFF khi đi kèm anti-cheat di chuyển',
      'Phát hiện GrimAC, Polar, Intave, Matrix, Vulcan',
      'Lệnh thực chiến: /vniac doctor • /vniac record • /vniac reload',
    ],
    faderValue: 0.5,
    explodeAmount: 0,
    cameraPos: [-0.28, 0.48, 3.0],
    cameraTarget: [0, 0.22, 0.3],
  },
];

export interface EditionItem {
  id: string;
  name: string;
  tag: string;
  dotPrice: string;
  priceVnd: string;
  priceUsd: string;
  period: string;
  featured?: boolean;
  description: string;
  features: string[];
  ctaLabel: string;
  href: string;
}

export const EDITIONS: EditionItem[] = [
  {
    id: 'open-test',
    name: 'Open-Test',
    tag: 'COMMUNITY RELEASE',
    dotPrice: 'FREE',
    priceVnd: '0₫',
    priceUsd: '$0',
    period: 'GitHub Releases',
    description:
      'Bản phát hành công khai để kiểm thử hiệu năng, độ tương thích Paper/Purpur/Folia và chẩn đoán qua /vniac doctor.',
    features: [
      'Đầy đủ gói AimA–D, CrystalAuraA, MaceSwapA',
      'ReachA / HitboxA / WallHitA & AutoClickerA',
      'Lõi Rust/JNI ~80.2 KB nhúng sẵn 3-OS trong 1 JAR',
      'VelocityA mặc định TẮT (tự đồng tồn tại)',
    ],
    ctaLabel: 'Tải Open-Test',
    href: RELEASES_URL,
  },
  {
    id: 'pro',
    name: 'VNIAC Pro',
    tag: 'RECOMMENDED • PLACEHOLDER',
    dotPrice: '299K',
    priceVnd: '299.000₫',
    priceUsd: '$12',
    period: '/ tháng (giá tham khảo)',
    featured: true,
    description:
      'Dành cho máy chủ PvP, Crystal SMP và Practice cần tinh chỉnh SPRT chuyên sâu cùng kênh cập nhật ưu tiên.',
    features: [
      'Toàn bộ kiểm tra Combat & SPRT 1X–4X tinh chỉnh sẵn',
      'Hồ sơ Butterfly / Drag click exemption cho PvP VN',
      'Hỗ trợ phân tích file log từ /vniac record',
      'Tài liệu tích hợp sự kiện vn.vniac.api',
    ],
    ctaLabel: 'Tải Trên GitHub',
    href: RELEASES_URL,
  },
  {
    id: 'network',
    name: 'Network Private',
    tag: 'ENTERPRISE • PLACEHOLDER',
    dotPrice: 'SYNC',
    priceVnd: 'Liên hệ',
    priceUsd: 'Custom',
    period: 'multi-server / proxy',
    description:
      'Cấu hình đồng bộ cho cụm Folia/Paper nhiều node chạy song song với GrimAC, Polar, Intave, Matrix hoặc Vulcan.',
    features: [
      'Hồ sơ coexistence riêng cho từng cụm máy chủ',
      'Khuyến nghị cấu hình VelocityA & threshold SPRT',
      'Hỗ trợ tích hợp alert webhook qua vn.vniac.api',
      'Kiểm tra sức khỏe định kỳ bằng /vniac doctor',
    ],
    ctaLabel: 'Xem Releases',
    href: RELEASES_URL,
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: 'compat',
    question: 'VNIAC v2.2.0 có chạy mượt trên Paper, Purpur và Folia 1.21.11+ không?',
    answer:
      'Có. VNIAC yêu cầu Java 21+ và hỗ trợ đầy đủ Paper, Purpur, Folia từ Minecraft 1.20 đến 1.21.11+. Luồng xử lý combat 64-tick hoạt động theo hướng packet-first và Zero-GC trên hot path để không làm tăng MSPT.',
  },
  {
    id: 'coexist',
    question: 'Tôi đang dùng GrimAC, Polar, Intave, Matrix hoặc Vulcan thì có xung đột không?',
    answer:
      'Không. VNIAC chuyên sâu hoàn toàn vào Combat Anti-Cheat (không bao gồm Fly, XRay, Nuker hay Scaffold). Riêng VelocityA mặc định ở trạng thái TẮT và sẽ tự động vô hiệu hóa khi phát hiện GrimAC, Polar, Intave, Matrix hoặc Vulcan đang chạy.',
  },
  {
    id: 'native',
    question: 'Tôi có cần cài đặt Rust hay biên dịch file .so / .dll trên VPS không?',
    answer:
      'Không cần. Một file JAR duy nhất đã nhúng sẵn 3 thư viện native (~80.2 KB) gồm Linux x64, Linux ARM64 và Windows x64. Khi server khởi động, VNIAC tự nhận diện hệ điều hành/kiến trúc và nạp lõi #![no_std] Rust/JNI tương ứng.',
  },
  {
    id: 'security',
    question: 'Layer 7 OBF và RegisterNatives bảo vệ plugin như thế nào?',
    answer:
      'Các hàm JNI chỉ được ánh xạ qua RegisterNatives, lược bỏ symbol khỏi binary native, tích hợp kiểm tra anti-tamper và không sử dụng đường fallback sang Java để hạn chế tối đa hành vi đảo ngược hoặc vá logic.',
  },
  {
    id: 'record',
    question: 'Dùng /vniac record và /vniac doctor như thế nào khi nghi ngờ báo nhầm?',
    answer:
      'Chạy /vniac doctor để kiểm tra tình trạng nạp lõi native 3-OS, phiên bản server và danh sách anti-cheat đồng tồn tại. Khi cần tái hiện tình huống PvP, dùng /vniac record để ghi lại mẫu combat phục vụ tinh chỉnh SPRT, sau đó áp dụng cấu hình nóng bằng /vniac reload.',
  },
];

export const SAMPLE_CONFIG_YAML = `# VNIAC v2.2.0 Native — Sample Config (Combat Only)
native:
  mode: AUTO_EMBEDDED # linux-x64 | linux-arm64 | windows-x64
  require-register-natives: true
  zero-gc-ring-ticks: 64

sprt:
  sensitivity-multiplier: 1.5 # Fader range: 1.0 - 4.0

checks:
  aim: [AimA, AimB, AimC, AimD]
  crystal-aura:
    enabled: true
    ping-compensation: true
  mace-swap:
    enabled: true # MC 1.21+ fall-smash cadence
  reach-wall:
    pose-interpolation-ticks: 2 # crouch/stand eye height
    wall-occlusion: true
  click:
    butterfly-drag-exempt: true
    totem-shield-guard: true
  velocity:
    enabled: false # Auto-OFF with GrimAC/Polar/Intave/Matrix/Vulcan

api:
  package: vn.vniac.api`;

export const COMMANDS_LIST = [
  {
    cmd: '/vniac doctor',
    desc: 'Kiểm tra lõi Rust/JNI (~80.2 KB), OS/arch, Java 21+, Folia/Paper và trạng thái auto-disable VelocityA.',
  },
  {
    cmd: '/vniac record <player>',
    desc: 'Ghi telemetry combat 64-tick (GCD, spawn-to-attack, CPS histogram) phục vụ rà soát false-flag.',
  },
  {
    cmd: '/vniac reload',
    desc: 'Nạp lại thông số ngưỡng SPRT và cấu hình check mà không cần khởi động lại máy chủ.',
  },
  {
    cmd: 'vn.vniac.api',
    desc: 'API Java chính thức để tích hợp listener cảnh báo, logging và dashboard riêng của server.',
  },
];

export const CHECK_GROUPS = [
  {
    code: 'AimA–D',
    detail: '64-tick Zero-GC combat context, Euclidean GCD sensitivity lock, strafe-reversal tracking, smoother & silent-aim snap-revert detection.',
  },
  {
    code: 'CrystalAuraA',
    detail: 'Ping-compensated spawn-to-attack timer, empty-swing ratio, hotbar place-break cadence variance.',
  },
  {
    code: 'MaceSwapA',
    detail: '1.21+ fall-smash swap cadence & timing variance detection.',
  },
  {
    code: 'ReachA / HitboxA / WallHitA',
    detail: 'Dual-tier blatant/ghost detection, 2-tick crouch/stand eye-height pose interpolation, wall occlusion check.',
  },
  {
    code: 'AutoClickerA / TriggerBotA / AutoTotemA / BadCombatA',
    detail: 'Uniform/triangular RNG detection với miễn trừ thông minh Butterfly/Drag click, offhand totem & shield-attack guards.',
  },
  {
    code: 'VelocityA (Default-OFF)',
    detail: 'Tự động vô hiệu hóa khi phát hiện GrimAC, Polar, Intave, Matrix hoặc Vulcan để tránh xung đột.',
  },
];
