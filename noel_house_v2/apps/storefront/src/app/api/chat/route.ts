import { NextRequest, NextResponse } from "next/server"

type ChatAction = {
  label: string
  url: string
}

type ScriptRule = {
  keywords: string[]
  reply: string
  actions: ChatAction[]
  suggestions?: string[]
}

const CATEGORY_ACTIONS: ChatAction[] = [
  { label: "Gift Box", url: "/categories/gift-box" },
  { label: "Nến thơm", url: "/categories/nen-thom" },
  { label: "Thông tươi", url: "/categories/thong-tuoi" },
  { label: "Góc trang trí", url: "/categories/goc-trang-tri" },
  { label: "Vòng nguyệt quế", url: "/categories/vong-nguyet-que" },
]

// Bỏ dấu tiếng Việt & chuyển về chữ thường để bắt từ khóa linh hoạt hơn
function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

const SCRIPT_RULES: ScriptRule[] = [
  {
    keywords: ["goi qua", "goi hang", "lam qua tang", "dich vu goi qua", "phi goi qua", "thiep qua tang"],
    reply:
      "Dạ với nhu cầu gói quà hoặc gói hàng theo yêu cầu, bạn vui lòng liên hệ nhân viên tại cửa hàng qua hotline để được hỗ trợ chi tiết nhé! Lưu ý nhỏ là dịch vụ gói quà sẽ có phụ phí tùy theo kích thước và kiểu gói ạ, nhân viên sẽ báo rõ trước khi thực hiện để bạn yên tâm lựa chọn. 🎁✨",
    actions: [{ label: "Xem Gift Box", url: "/categories/gift-box" }],
    suggestions: [
      "Gợi ý quà tặng & Gift Box",
      "Phí ship nội thành & ngoại thành?",
      "Địa chỉ và giờ mở cửa shop?",
    ],
  },
  {
    keywords: ["ship", "giao hang", "phi ship", "van chuyen", "noi thanh", "ngoai thanh", "hoa toc", "tieu chuan"],
    reply:
      "NoelHouse hiện chỉ giao hàng khu vực nội thành (không giao ngoại thành) với 2 hình thức:\n• Giao tiêu chuẩn: 30.000đ, nhận hàng trong 1–2 ngày.\n• Giao hỏa tốc: 100.000đ, nhận hàng trong 1–2 giờ. ❄️",
    actions: [
      { label: "Xem cửa hàng", url: "/store" },
      { label: "Xem giỏ hàng", url: "/cart" },
    ],
    suggestions: [
      "Gợi ý đồ trang trí Noel nổi bật",
      "Chính sách đổi trả thế nào?",
      "Địa chỉ và giờ mở cửa shop?",
    ],
  },
  {
    keywords: ["doi tra", "hoan tien", "bao hanh", "be vo", "loi san pham", "loi"],
    reply:
      "NoelHouse hỗ trợ đổi/trả trong vòng 7 ngày nếu sản phẩm gặp lỗi do vận chuyển hoặc nhà sản xuất. Bạn giữ nguyên tình trạng sản phẩm và hóa đơn để được hỗ trợ nhanh nhé! 🎁",
    actions: [{ label: "Khám phá sản phẩm", url: "/store" }],
    suggestions: [
      "Phí ship nội thành & ngoại thành?",
      "Gói quà làm quà tặng",
      "Địa chỉ và giờ mở cửa shop?",
    ],
  },
  {
    keywords: ["thong tuoi", "cay thong tuoi", "la thong tuoi"],
    reply:
      "Danh mục Thông tươi của NoelHouse mang hương thông tự nhiên và sắc xanh lễ hội tươi mới cho không gian dịp Giáng sinh. Bạn bấm vào nút bên dưới để xem các mẫu Thông tươi nhé! 🌲✨",
    actions: [{ label: "Xem Thông tươi", url: "/categories/thong-tuoi" }],
    suggestions: [
      "Vòng nguyệt quế Noel",
      "Góc trang trí Noel",
      "Phí ship nội thành & ngoại thành?",
    ],
  },
  {
    keywords: ["vong nguyet que", "nguyet que", "wreath"],
    reply:
      "Danh mục Vòng nguyệt quế có các mẫu vòng treo cửa, treo tường mang đậm không khí Giáng sinh ấm áp. Bạn bấm vào nút bên dưới để tham khảo mẫu nhé! 🎄✨",
    actions: [{ label: "Xem Vòng nguyệt quế", url: "/categories/vong-nguyet-que" }],
    suggestions: [
      "Thông tươi Noel",
      "Góc trang trí Noel",
      "Gói quà làm quà tặng",
    ],
  },
  {
    keywords: ["nen thom", "nen", "thom", "tinh dau"],
    reply:
      "Danh mục Nến thơm của NoelHouse có các dòng nến tạo hương và ánh sáng ấm cúng cho phòng khách, bàn làm việc hoặc làm quà tặng. Bạn bấm vào nút bên dưới để xem chi tiết nhé! 🕯️✨",
    actions: [{ label: "Xem Nến thơm", url: "/categories/nen-thom" }],
    suggestions: [
      "Gói quà làm quà tặng",
      "Gợi ý đồ trang trí Noel nổi bật",
      "Phí ship nội thành & ngoại thành?",
    ],
  },
  {
    keywords: ["goc trang tri", "decor goc", "set trang tri"],
    reply:
      "Danh mục Góc trang trí giúp bạn dễ dàng setup góc nhà, bàn làm việc hoặc góc chụp ảnh mùa lễ hội. Bạn bấm vào nút bên dưới để xem ngay nhé! 🎄✨",
    actions: [{ label: "Xem Góc trang trí", url: "/categories/goc-trang-tri" }],
    suggestions: [
      "Thông tươi Noel",
      "Vòng nguyệt quế Noel",
      "Gói quà làm quà tặng",
    ],
  },
  {
    keywords: ["qua tang", "qua", "tang", "gift box", "giftbox", "set qua", "set giang sinh"],
    reply:
      "Danh mục Gift Box có sẵn các hộp quà và set Giáng sinh chỉn chu cho người thân, bạn bè hay đồng nghiệp. Bạn bấm vào nút bên dưới để xem nhé! 🎁✨",
    actions: [{ label: "Xem Gift Box", url: "/categories/gift-box" }],
    suggestions: [
      "Gói quà làm quà tặng",
      "Shop có bán nến thơm không?",
      "Phí ship nội thành & ngoại thành?",
    ],
  },
  {
    keywords: ["do trang tri", "trang tri noel", "trang tri", "cay thong", "thong noel", "den", "chau", "noel noi bat"],
    reply:
      "Các món trang trí Noel nổi bật tại NoelHouse gồm Thông tươi, Vòng nguyệt quế và các set decor cho Góc trang trí thêm ấm áp. Bạn bấm vào nút bên dưới để xem ngay nhé! 🎄✨",
    actions: [{ label: "Xem Góc trang trí", url: "/categories/goc-trang-tri" }],
    suggestions: [
      "Thông tươi Noel",
      "Vòng nguyệt quế Noel",
      "Gói quà làm quà tặng",
    ],
  },
  {
    keywords: ["dia chi", "gio mo cua", "mo cua", "lien he", "o dau", "cua hang o dau"],
    reply:
      "NoelHouse phục vụ đặt hàng trực tuyến 24/7 trên website và hỗ trợ giao hàng nhanh tại TP.HCM. Giờ mở cửa: 10:00 - 22:00 (tất cả các ngày trong tuần). Địa chỉ: 123 Đường ABC, Quận 10, TP.HCM. Bạn có thể xem mẫu mã, giá bán và đặt trực tiếp trên trang cửa hàng bất cứ lúc nào nhé! 🎄",
    actions: [{ label: "Khám phá cửa hàng", url: "/store" }],
    suggestions: [
      "Phí ship nội thành & ngoại thành?",
      "Gợi ý đồ trang trí Noel nổi bật",
      "Gói quà làm quà tặng",
    ],
  },
  {
    keywords: [
      "xin chao",
      "chao",
      "hi",
      "hello",
      "alo",
      "cam on",
      "thanks",
      "shop ban gi",
      "ban gi",
      "mat hang gi",
      "co mat hang",
      "san pham gi",
      "co san pham",
      "danh muc",
      "tu van",
      "minh muon tu van",
      "tu van qua tang",
    ],
    reply:
      "Dạ NoelHouse xin chào! 🎄 Hiện shop có các mặt hàng:\n• Gift Box\n• Nến thơm\n• Thông tươi\n• Góc trang trí\n• Vòng nguyệt quế\n\nBạn bấm vào từng nút bên dưới để đi thẳng tới danh mục mong muốn, hoặc nhắn thêm nhu cầu để mình hỗ trợ thêm nhé!",
    actions: CATEGORY_ACTIONS,
    suggestions: [
      "Gói quà làm quà tặng",
      "Gợi ý đồ trang trí Noel nổi bật",
      "Phí ship nội thành & ngoại thành?",
    ],
  },
]

const DEFAULT_RESPONSE = {
  reply:
    "Dạ hiện sản phẩm này không có tại NoelHouse ạ. NoelHouse kinh doanh các mặt hàng về Giáng sinh như Gift Box, Nến thơm, Thông tươi, Góc trang trí và Vòng nguyệt quế. Bạn cần tư vấn về mặt hàng hay sản phẩm nào, hoặc muốn ghé xem trực tiếp các danh mục của shop không ạ? 🎄✨",
  actions: CATEGORY_ACTIONS,
  suggestions: [
    "Gợi ý quà tặng & Gift Box",
    "Gợi ý đồ trang trí Noel nổi bật",
    "Shop có bán nến thơm không?",
    "Gói quà làm quà tặng",
  ],
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const rawMessage = typeof body?.message === "string" ? body.message : ""
    const normalized = normalizeText(rawMessage)

    if (!normalized) {
      return NextResponse.json(
        {
          reply: "Bạn hãy nhập câu hỏi hoặc chọn một gợi ý bên dưới nhé! 🎄",
          actions: [{ label: "Khám phá cửa hàng", url: "/store" }],
        },
        { status: 200 }
      )
    }

    const matched = SCRIPT_RULES.find((rule) =>
      rule.keywords.some((kw) => normalized.includes(kw))
    )

    if (matched) {
      return NextResponse.json(
        {
          reply: matched.reply,
          actions: matched.actions.slice(0, 5),
          suggestions: matched.suggestions,
        },
        { status: 200 }
      )
    }

    return NextResponse.json(DEFAULT_RESPONSE, { status: 200 })
  } catch {
    return NextResponse.json(DEFAULT_RESPONSE, { status: 200 })
  }
}