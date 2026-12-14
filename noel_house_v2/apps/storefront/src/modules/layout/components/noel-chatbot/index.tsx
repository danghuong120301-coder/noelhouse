"use client"

import React, { useState, useRef, useEffect } from "react"
import { useParams } from "next/navigation"
import { ChatBubbleLeftRight, XMark, ArrowUpRightMini } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ChatAction = {
  label: string
  url: string
}

type ChatMessage = {
  id: string
  role: "user" | "bot"
  text: string
  actions?: ChatAction[]
}

type ScriptResponse = {
  reply: string
  actions: ChatAction[]
  suggestions?: string[]
}

const INITIAL_SUGGESTIONS = [
  "Phí ship nội thành & ngoại thành?",
  "Gợi ý đồ trang trí Noel nổi bật",
  "Gói quà làm quà tặng",
  "Shop có bán nến thơm không?",
  "Chính sách đổi trả thế nào?",
  "Địa chỉ và giờ mở cửa shop?",
]

const CATEGORY_ACTIONS: ChatAction[] = [
  { label: "Gift Box", url: "/categories/gift-box" },
  { label: "Nến thơm", url: "/categories/nen-thom" },
  { label: "Thông tươi", url: "/categories/thong-tuoi" },
  { label: "Góc trang trí", url: "/categories/goc-trang-tri" },
  { label: "Vòng nguyệt quế", url: "/categories/vong-nguyet-que" },
]

const UNSUPPORTED_ITEM_RESPONSE: ScriptResponse = {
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

const REQUEST_TIMEOUT_MS = 12000

// Avatar trợ lý mùa Giáng sinh thân thiện ở góc trái header
function AssistantAvatar() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-7 w-7"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Mũ Noel nhỏ xinh */}
      <path
        d="M9 14.5C10.2 9.2 14.5 6.5 19.5 7.2C23.6 7.8 26.2 10.6 27.2 14.5H9Z"
        fill="#C81D3A"
      />
      <circle cx="27.8" cy="14.2" r="2.3" fill="#EFE9DC" />
      <rect x="8" y="13.5" width="20" height="3.2" rx="1.6" fill="#EFE9DC" />
      {/* Khuôn mặt trợ lý */}
      <circle cx="18" cy="22.5" r="7.5" fill="#FDE6C4" />
      {/* Má hồng thân thiện */}
      <circle cx="13.8" cy="24" r="1.4" fill="#E88D8D" opacity="0.7" />
      <circle cx="22.2" cy="24" r="1.4" fill="#E88D8D" opacity="0.7" />
      {/* Mắt & nụ cười */}
      <circle cx="15.3" cy="22" r="1.15" fill="#2B1B17" />
      <circle cx="20.7" cy="22" r="1.15" fill="#2B1B17" />
      <path
        d="M15.6 25.3C16.3 26.4 17.1 26.8 18 26.8C18.9 26.8 19.7 26.4 20.4 25.3"
        stroke="#2B1B17"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Họa tiết Giáng sinh nhỏ rải rác nhẹ trên nền vùng chat
function ChristmasScatterPattern() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
      aria-hidden="true"
    >
      {/* Cây thông nhỏ trên trái */}
      <svg
        viewBox="0 0 32 32"
        className="absolute top-5 left-4 h-7 w-7 text-[#0F2E24]/[0.09] -rotate-12"
        fill="currentColor"
      >
        <path d="M16 3L8.5 13.5H12.5L7 21.5H14.2V28H17.8V21.5H25L19.5 13.5H23.5L16 3Z" />
      </svg>

      {/* Ngôi sao nhỏ góc trên phải */}
      <svg
        viewBox="0 0 24 24"
        className="absolute top-10 right-6 h-5 w-5 text-[#DFBA73]/30 rotate-12"
        fill="currentColor"
      >
        <path d="M12 2.5L14.7 8.4L21 9.2L16.4 13.6L17.6 20L12 16.9L6.4 20L7.6 13.6L3 9.2L9.3 8.4L12 2.5Z" />
      </svg>

      {/* Bông tuyết giữa phải */}
      <svg
        viewBox="0 0 24 24"
        className="absolute top-36 right-4 h-6 w-6 text-[#5C061C]/[0.08]"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M12 3V21M5.5 6.5L18.5 17.5M18.5 6.5L5.5 17.5" />
      </svg>

      {/* Hộp quà nhỏ phía dưới trái */}
      <svg
        viewBox="0 0 28 28"
        className="absolute bottom-24 left-5 h-6 w-6 text-[#5C061C]/[0.09] rotate-6"
        fill="currentColor"
      >
        <rect x="4" y="11" width="20" height="13" rx="2" />
        <rect x="12.7" y="11" width="2.6" height="13" fill="#EFE9DC" />
        <path
          d="M14 11C12.5 8.5 9 8 8.5 10C8 11.5 11.5 11.5 14 11ZM14 11C15.5 8.5 19 8 19.5 10C20 11.5 16.5 11.5 14 11Z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>

      {/* Bông tuyết & chấm sao nhỏ rải rác thêm */}
      <svg
        viewBox="0 0 24 24"
        className="absolute bottom-12 right-10 h-5 w-5 text-[#0F2E24]/[0.08] -rotate-6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M12 4V20M6.5 7.5L17.5 16.5M17.5 7.5L6.5 16.5" />
      </svg>

      <span className="absolute top-24 left-24 h-1.5 w-1.5 rounded-full bg-[#DFBA73]/40" />
      <span className="absolute bottom-36 right-16 h-1.5 w-1.5 rounded-full bg-[#5C061C]/15" />
      <span className="absolute top-1/2 left-10 h-1.5 w-1.5 rounded-full bg-[#0F2E24]/15" />
    </div>
  )
}

// Chuẩn hóa chuỗi (bỏ dấu, viết thường, gom khoảng trắng) để nhận diện mọi câu gợi ý cũ/mới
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

// Làm sạch link để tránh /vn/vn/... khi đi qua LocalizedClientLink
function normalizeStoreUrl(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== "string") return "/store"
  const cleaned = rawUrl.trim().replace(/^\/(vn|us|en)(\/|$)/i, "/")
  if (!cleaned || cleaned === "/") return "/store"
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`
}

// Khớp câu hỏi hoặc nút gợi ý theo script có sẵn
function matchScriptReply(rawQuery: string): ScriptResponse | null {
  const q = normalizeText(rawQuery)
  if (!q) return null

  const hasAny = (words: string[]) => words.some((w) => q.includes(w))

  // 1. Gói quà làm quà tặng / gói hàng theo yêu cầu
  if (
    hasAny([
      "goi qua",
      "goi hang",
      "lam qua tang",
      "dich vu goi qua",
      "phi goi qua",
      "thiep qua tang",
    ])
  ) {
    return {
      reply:
        "Dạ với nhu cầu gói quà hoặc gói hàng theo yêu cầu, bạn vui lòng liên hệ nhân viên tại cửa hàng qua hotline để được hỗ trợ chi tiết nhé! Lưu ý nhỏ là dịch vụ gói quà sẽ có phụ phí tùy theo kích thước và kiểu gói ạ, nhân viên sẽ báo rõ trước khi thực hiện để bạn yên tâm lựa chọn. 🎁✨",
      actions: [{ label: "Xem Gift Box", url: "/categories/gift-box" }],
      suggestions: [
        "Gợi ý quà tặng & Gift Box",
        "Phí ship nội thành & ngoại thành?",
        "Địa chỉ và giờ mở cửa shop?",
      ],
    }
  }

  // 2. Phí ship nội thành (không giao ngoại thành)
  if (hasAny(["phi ship", "ship", "giao hang", "van chuyen", "noi thanh", "ngoai thanh"])) {
    return {
      reply:
        "NoelHouse hiện chỉ giao hàng khu vực nội thành (không giao ngoại thành) với 2 hình thức:\n• Giao tiêu chuẩn: 30.000đ, nhận hàng trong 1–2 ngày.\n• Giao hỏa tốc: 100.000đ, nhận hàng trong 1-2 giờ. ❄️",
      actions: [
        { label: "Xem cửa hàng", url: "/store" },
        { label: "Xem giỏ hàng", url: "/cart" },
      ],
      suggestions: [
        "Gợi ý đồ trang trí Noel nổi bật",
        "Chính sách đổi trả thế nào?",
        "Địa chỉ và giờ mở cửa shop?",
      ],
    }
  }

  // 3. Đổi trả
  if (hasAny(["doi tra", "hoan tien", "bao hanh", "be vo", "loi san pham", "loi"])) {
    return {
      reply:
        "NoelHouse hỗ trợ đổi/trả trong vòng 7 ngày nếu sản phẩm gặp lỗi do vận chuyển hoặc nhà sản xuất. Bạn giữ nguyên tình trạng sản phẩm và hóa đơn để được hỗ trợ nhanh nhé! 🎁",
      actions: [{ label: "Khám phá sản phẩm", url: "/store" }],
      suggestions: [
        "Phí ship nội thành & ngoại thành?",
        "Gói quà làm quà tặng",
        "Địa chỉ và giờ mở cửa shop?",
      ],
    }
  }

  // 4. Luật riêng từng danh mục (chỉ hiện đúng 1 nút tương ứng)
  if (hasAny(["thong tuoi", "cay thong tuoi", "la thong tuoi"])) {
    return {
      reply:
        "Danh mục Thông tươi của NoelHouse mang hương thông tự nhiên và sắc xanh lễ hội tươi mới cho không gian dịp Giáng sinh. Bạn bấm vào nút bên dưới để xem các mẫu Thông tươi nhé! 🌲✨",
      actions: [{ label: "Xem Thông tươi", url: "/categories/thong-tuoi" }],
      suggestions: [
        "Vòng nguyệt quế Noel",
        "Góc trang trí Noel",
        "Phí ship nội thành & ngoại thành?",
      ],
    }
  }

  if (hasAny(["vong nguyet que", "nguyet que", "wreath"])) {
    return {
      reply:
        "Danh mục Vòng nguyệt quế có các mẫu vòng treo cửa, treo tường mang đậm không khí Giáng sinh ấm áp. Bạn bấm vào nút bên dưới để tham khảo mẫu nhé! 🎄✨",
      actions: [{ label: "Xem Vòng nguyệt quế", url: "/categories/vong-nguyet-que" }],
      suggestions: [
        "Thông tươi Noel",
        "Góc trang trí Noel",
        "Gói quà làm quà tặng",
      ],
    }
  }

  if (hasAny(["nen thom", "nen", "thom", "tinh dau"])) {
    return {
      reply:
        "Danh mục Nến thơm của NoelHouse có các dòng nến tạo hương và ánh sáng ấm cúng cho phòng khách, bàn làm việc hoặc làm quà tặng. Bạn bấm vào nút bên dưới để xem chi tiết nhé! 🕯️✨",
      actions: [{ label: "Xem Nến thơm", url: "/categories/nen-thom" }],
      suggestions: [
        "Gói quà làm quà tặng",
        "Gợi ý đồ trang trí Noel nổi bật",
        "Phí ship nội thành & ngoại thành?",
      ],
    }
  }

  if (hasAny(["goc trang tri", "decor goc", "set trang tri"])) {
    return {
      reply:
        "Danh mục Góc trang trí giúp bạn dễ dàng setup góc nhà, bàn làm việc hoặc góc chụp ảnh mùa lễ hội. Bạn bấm vào nút bên dưới để xem ngay nhé! 🎄✨",
      actions: [{ label: "Xem Góc trang trí", url: "/categories/goc-trang-tri" }],
      suggestions: [
        "Thông tươi Noel",
        "Vòng nguyệt quế Noel",
        "Gói quà làm quà tặng",
      ],
    }
  }

  if (hasAny(["qua tang", "qua", "tang", "gift box", "giftbox", "set qua", "set giang sinh"])) {
    return {
      reply:
        "Danh mục GiftBox có sẵn các hộp quà và set Giáng sinh chỉn chu cho người thân, bạn bè hay đồng nghiệp. Bạn bấm vào nút bên dưới để xem nhé! 🎁✨",
      actions: [{ label: "Xem Gift Box", url: "/categories/gift-box" }],
      suggestions: [
        "Gói quà làm quà tặng",
        "Shop có bán nến thơm không?",
        "Phí ship nội thành & ngoại thành?",
      ],
    }
  }

  // 5. Gợi ý đồ trang trí Noel nổi bật (chung)
  if (
    hasAny([
      "do trang tri",
      "trang tri noel",
      "trang tri",
      "cay thong",
      "thong noel",
      "den",
      "chau",
      "noel noi bat",
    ])
  ) {
    return {
      reply:
        "Các món trang trí Noel nổi bật tại NoelHouse gồm Thông tươi, Vòng nguyệt quế và các set decor cho Góc trang trí thêm ấm áp. Bạn bấm vào nút bên dưới để xem ngay nhé! 🎄✨",
      actions: [{ label: "Xem Góc trang trí", url: "/categories/goc-trang-tri" }],
      suggestions: [
        "Thông tươi Noel",
        "Vòng nguyệt quế Noel",
        "Gói quà làm quà tặng",
      ],
    }
  }

  // 6. Địa chỉ và giờ mở cửa
  if (hasAny(["dia chi", "gio mo cua", "mo cua", "lien he", "o dau", "cua hang o dau"])) {
    return {
      reply:
        "NoelHouse phục vụ đặt hàng trực tuyến 24/7 trên website và hỗ trợ giao hàng nhanh tại TP.HCM. Giờ mở cửa: 10:00 - 22:00 (tất cả các ngày trong tuần). Địa chỉ: 123 Đường ABC, Quận 10, TP.HCM. Bạn có thể xem mẫu mã, giá bán và đặt trực tiếp trên trang cửa hàng bất cứ lúc nào nhé! 🎄",
      actions: [{ label: "Khám phá cửa hàng", url: "/store" }],
      suggestions: [
        "Phí ship nội thành & ngoại thành?",
        "Gợi ý đồ trang trí Noel nổi bật",
        "Gói quà làm quà tặng",
      ],
    }
  }

  // 7. Chào hỏi / hỏi shop bán gì / tư vấn chung -> gợi ý đủ danh mục + nút đi thẳng từng danh mục
  if (
    hasAny([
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
    ])
  ) {
    return {
      reply:
        "Dạ NoelHouse xin chào! 🎄 Hiện shop có các mặt hàng:\n• Gift Box\n• Nến thơm\n• Thông tươi\n• Góc trang trí\n• Vòng nguyệt quế\n\nBạn bấm vào từng nút bên dưới để đi thẳng tới danh mục mong muốn, hoặc nhắn thêm nhu cầu để mình hỗ trợ thêm nhé!",
      actions: CATEGORY_ACTIONS,
      suggestions: [
        "Gói quà làm quà tặng",
        "Gợi ý đồ trang trí Noel nổi bật",
        "Phí ship nội thành & ngoại thành?",
      ],
    }
  }

  return null
}

export default function NoelChatbot() {
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "vn"

  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "bot",
      text: "Xin chào! 🎄 Mình là trợ lý ảo của NoelHouse. Bạn cần tìm đồ trang trí Giáng sinh, xem giá sản phẩm hay hỏi về phí giao hàng cứ nhắn mình nhé!",
      actions: [{ label: "Khám phá cửa hàng", url: "/store" }],
    },
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isOpen, isLoading])

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim()
    if (!query || isLoading) return

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: query,
    }

    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsLoading(true)

    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => {
      controller.abort()
    }, REQUEST_TIMEOUT_MS)

    try {
      // 1. Ưu tiên khớp script có sẵn để phản hồi tức thì, chính xác cho các câu gợi ý
      const scripted = matchScriptReply(query)
      if (scripted) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "bot",
            text: scripted.reply,
            actions: scripted.actions,
          },
        ])
        if (scripted.suggestions && scripted.suggestions.length > 0) {
          setSuggestions(scripted.suggestions)
        }
        return
      }

      // 2. Nếu không khớp script có sẵn, gọi /api/chat
      const historyPayload = messages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        text: m.text,
      }))

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: historyPayload,
          countryCode,
        }),
        signal: controller.signal,
      })

      const data = await res.json()
      const cleanActions: ChatAction[] = Array.isArray(data?.actions)
        ? data.actions.map((act: ChatAction) => ({
            label: act.label,
            url: normalizeStoreUrl(act.url),
          }))
        : []

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "bot",
        text: data?.reply || UNSUPPORTED_ITEM_RESPONSE.reply,
        actions: cleanActions.length > 0 ? cleanActions : UNSUPPORTED_ITEM_RESPONSE.actions,
      }

      setMessages((prev) => [...prev, botMsg])
      if (Array.isArray(data?.suggestions) && data.suggestions.length > 0) {
        setSuggestions(data.suggestions)
      } else if (UNSUPPORTED_ITEM_RESPONSE.suggestions) {
        setSuggestions(UNSUPPORTED_ITEM_RESPONSE.suggestions)
      }
    } catch (err: unknown) {
      const isTimeout = err instanceof Error && err.name === "AbortError"
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "bot",
          text: isTimeout
            ? "Phản hồi mất hơi nhiều thời gian (quá 12 giây), bạn thử gửi lại giúp mình nhé! ❄️"
            : UNSUPPORTED_ITEM_RESPONSE.reply,
          actions: isTimeout ? [] : UNSUPPORTED_ITEM_RESPONSE.actions,
        },
      ])
      if (!isTimeout && UNSUPPORTED_ITEM_RESPONSE.suggestions) {
        setSuggestions(UNSUPPORTED_ITEM_RESPONSE.suggestions)
      }
    } finally {
      window.clearTimeout(timeoutId)
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
      {/* Khung cửa sổ Chat */}
      {isOpen && (
        <div className="mb-4 flex h-[520px] w-[350px] sm:w-[390px] flex-col overflow-hidden rounded-2xl border border-[#DFBA73]/40 bg-[#EFE9DC] shadow-[0_20px_50px_rgba(0,0,0,0.35)] transition-all">
          {/* Header đỏ đô */}
          <div className="flex items-center justify-between bg-[#5C061C] px-4 py-3.5 text-[#DFBA73] border-b border-[#DFBA73]/25">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2E24] border border-[#DFBA73]/60 overflow-hidden">
                <AssistantAvatar />
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-wide text-[#FFD166]">
                  Chat với Noelhouse
                </h4>
                <p className="text-[11px] text-[#DFBA73]/80">
                  Tư vấn quà tặng & trang trí 24/7
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Đóng chat"
              className="rounded-full p-1.5 text-[#DFBA73]/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <XMark />
            </button>
          </div>

          {/* Danh sách tin nhắn + họa tiết Giáng sinh rải rác */}
          <div className="relative flex-1 overflow-y-auto p-4 text-sm">
            <ChristmasScatterPattern />
            <div className="relative z-10 space-y-3.5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-line shadow-sm ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-[#5C061C] text-[#EFE9DC]"
                        : "rounded-bl-sm border border-[#5C061C]/15 bg-white/95 text-neutral-800"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Các nút hành động điều hướng (Xem sản phẩm, danh mục, chính sách...) */}
                  {msg.role === "bot" && msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-[88%]">
                      {msg.actions.map((action, idx) => (
                        <LocalizedClientLink
                          key={idx}
                          href={normalizeStoreUrl(action.url)}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0F2E24]/20 bg-[#0F2E24] px-3 py-1.5 text-xs font-medium text-[#DFBA73] shadow-sm hover:bg-[#164234] hover:text-white transition-colors"
                        >
                          <span>{action.label}</span>
                          <ArrowUpRightMini className="h-3.5 w-3.5" />
                        </LocalizedClientLink>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Hiệu ứng đang gõ */}
              {isLoading && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-sm border border-[#5C061C]/15 bg-white/95 px-4 py-2.5 text-xs text-neutral-500 italic">
                    Trợ lý NoelHouse đang tìm thông tin... 🎄
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Gợi ý câu hỏi nhanh (Quick Replies) */}
          {suggestions.length > 0 && !isLoading && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-[#5C061C]/10 bg-[#E8DCC4]/70 px-3 py-2 no-scrollbar">
              {suggestions.map((sug, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSendMessage(sug)}
                  className="shrink-0 rounded-full border border-[#5C061C]/25 bg-white/90 px-3 py-1 text-xs font-medium text-[#5C061C] hover:bg-[#5C061C] hover:text-[#DFBA73] transition-colors cursor-pointer"
                >
                  {sug}
                </button>
              ))}
            </div>
          )}

          {/* Ô nhập tin nhắn */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage()
            }}
            className="flex items-center gap-2 border-t border-[#5C061C]/15 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về sản phẩm, giá, phí ship..."
              className="flex-1 bg-transparent px-2.5 py-1.5 text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="rounded-xl bg-[#5C061C] px-3.5 py-2 text-xs font-semibold text-[#DFBA73] hover:bg-[#7A0926] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Gửi
            </button>
          </form>
        </div>
      )}

      {/* Nút bong bóng mở Chat ở góc phải dưới */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Mở trợ lý tư vấn NoelHouse"
        className="group flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#DFBA73] bg-[#5C061C] text-[#FFD166] shadow-[0_8px_25px_rgba(92,6,28,0.45)] hover:scale-105 hover:bg-[#730823] transition-all duration-200 cursor-pointer"
      >
        {isOpen ? (
          <XMark className="h-6 w-6" />
        ) : (
          <ChatBubbleLeftRight className="h-6 w-6" />
        )}
      </button>
    </div>
  )
}