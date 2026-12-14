"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { submitContactMessage } from "@lib/data/contact"

const BE_VIETNAM_FONT: React.CSSProperties = {
  fontFamily: "var(--font-be-vietnam-pro), 'Be Vietnam Pro', sans-serif",
}

// Nền caro tartan vintage tông xanh biển đậm và trầm hơn
const VINTAGE_BLUE_PLAID_STYLES = {
  backgroundColor: "#AECBE0",
  backgroundImage: `
    repeating-linear-gradient(
      90deg,
      rgba(68, 114, 152, 0.34) 0px,
      rgba(68, 114, 152, 0.34) 44px,
      transparent 44px,
      transparent 88px,
      rgba(104, 149, 184, 0.38) 88px,
      rgba(104, 149, 184, 0.38) 110px,
      transparent 110px,
      transparent 154px
    ),
    repeating-linear-gradient(
      0deg,
      rgba(68, 114, 152, 0.34) 0px,
      rgba(68, 114, 152, 0.34) 44px,
      transparent 44px,
      transparent 88px,
      rgba(104, 149, 184, 0.38) 88px,
      rgba(104, 149, 184, 0.38) 110px,
      transparent 110px,
      transparent 154px
    ),
    repeating-linear-gradient(
      90deg,
      transparent 0px,
      transparent 64px,
      rgba(244, 248, 252, 0.48) 64px,
      rgba(244, 248, 252, 0.48) 67px,
      transparent 67px,
      transparent 130px,
      rgba(43, 83, 118, 0.32) 130px,
      rgba(43, 83, 118, 0.32) 134px,
      transparent 134px,
      transparent 154px
    ),
    repeating-linear-gradient(
      0deg,
      transparent 0px,
      transparent 64px,
      rgba(244, 248, 252, 0.48) 64px,
      rgba(244, 248, 252, 0.48) 67px,
      transparent 67px,
      transparent 130px,
      rgba(43, 83, 118, 0.32) 130px,
      rgba(43, 83, 118, 0.32) 134px,
      transparent 134px,
      transparent 154px
    ),
    repeating-linear-gradient(
      45deg,
      rgba(28, 58, 84, 0.06) 0px,
      rgba(28, 58, 84, 0.06) 2px,
      transparent 2px,
      transparent 4px
    )
  `,
}

// Lớp vân giấy nhăn vintage phủ toàn trang
const CrinkledPaperOverlay = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-35 mix-blend-multiply select-none"
    >
      <svg className="w-full h-full">
        <filter id="vintage-crinkled-paper">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.025"
            numOctaves="5"
            seed="14"
            result="noise"
          />
          <feDiffuseLighting
            in="noise"
            lightingColor="#ffffff"
            surfaceScale="2.2"
          >
            <feDistantLight azimuth="45" elevation="58" />
          </feDiffuseLighting>
        </filter>
        <rect
          width="100%"
          height="100%"
          filter="url(#vintage-crinkled-paper)"
        />
      </svg>
    </div>
  )
}

// Tem thư & Dấu mộc bưu điện vintage tông đỏ Burgundy
const VintagePostageStamp = () => {
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-end select-none text-[#7A0B1D]"
    >
      {/* Dấu mộc hình bát giác bên trái tem */}
      <div className="relative -mr-3 z-10 border border-[#7A0B1D]/75 bg-[#F4EBD7]/90 px-2.5 py-1.5 text-center leading-tight rotate-[-3deg]">
        <div className="border-b border-[#7A0B1D]/50 pb-1 mb-1 flex justify-center">
          <svg
            width="22"
            height="16"
            viewBox="0 0 24 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          >
            <path d="M2 14 C8 12, 14 7, 21 3" />
            <path d="M7 12 L5 7 M11 10 L9 5 M15 7 L14 2 M9 11 L13 14 M14 8 L18 11" />
          </svg>
        </div>
        <p className="text-[9px] font-semibold tracking-widest uppercase">
          NOEL
        </p>
        <p className="text-[9px] font-medium tracking-wider">POST / 25</p>
      </div>

      {/* Khung tem vuông góc trên phải */}
      <div className="relative w-16 h-20 border border-[#7A0B1D]/75 p-1 flex items-center justify-center">
        <div className="w-full h-full border border-dashed border-[#7A0B1D]/45 flex flex-col items-center justify-center text-[8px] tracking-widest uppercase text-[#7A0B1D]/75 leading-tight text-center">
          <span>PLACE</span>
          <span>STAMP</span>
          <span>HERE</span>
        </div>
      </div>

      {/* Dấu mộc tròn đè lên tem */}
      <div className="absolute -left-5 -top-2 z-20 w-[72px] h-[72px] rounded-full border-2 border-[#7A0B1D]/85 flex items-center justify-center rotate-[-12deg] pointer-events-none bg-[#F4EBD7]/25">
        <div className="w-[62px] h-[62px] rounded-full border border-[#7A0B1D]/75 flex flex-col items-center justify-center p-1 text-center">
          <span className="text-[6.5px] font-bold tracking-[0.14em] uppercase">
            MERRY CHRISTMAS
          </span>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="my-0.5 text-[#7A0B1D]/90"
          >
            <path d="M17 3l-1.5 2.5L14 4l-.5 2.5L15 8v2.5l-5 1.5-2-2.5-1.5 1 1.5 3v5.5h1.5v-4.5l3.5-.5v5h1.5v-6l2-2V7.5L19 5l-2-2z" />
          </svg>
          <span className="text-[6px] font-semibold tracking-[0.12em] uppercase">
            NOEL HOUSE
          </span>
        </div>
      </div>
    </div>
  )
}

type ContactFormProps = {
  initialCustomer?: {
    id: string
    name: string
    email: string
    phone: string
  } | null
}

export default function ContactForm({ initialCustomer }: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: initialCustomer?.name || "",
    email: initialCustomer?.email || "",
    phone: initialCustomer?.phone || "",
    message: "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (initialCustomer) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || initialCustomer.name || "",
        email: prev.email || initialCustomer.email || "",
        phone: prev.phone || initialCustomer.phone || "",
      }))
    }
  }, [initialCustomer])

  // Áp nền caro xanh biển phủ kín toàn bộ trang (xóa nền kem dư trên/dưới Navbar & Footer)
  useEffect(() => {
    const body = document.body
    const main = document.querySelector("main")

    const prevBodyBgColor = body.style.backgroundColor
    const prevBodyBgImage = body.style.backgroundImage
    const prevMainBgColor = main ? main.style.backgroundColor : ""
    const prevMainBgImage = main ? main.style.backgroundImage : ""

    body.style.backgroundColor = VINTAGE_BLUE_PLAID_STYLES.backgroundColor
    body.style.backgroundImage = VINTAGE_BLUE_PLAID_STYLES.backgroundImage

    if (main) {
      main.style.backgroundColor = "transparent"
      main.style.backgroundImage = "none"
    }

    return () => {
      body.style.backgroundColor = prevBodyBgColor
      body.style.backgroundImage = prevBodyBgImage
      if (main) {
        main.style.backgroundColor = prevMainBgColor
        main.style.backgroundImage = prevMainBgImage
      }
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setErrorMessage(null)

    try {
      await submitContactMessage({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        customer_id: initialCustomer?.id || null,
      })
      setSubmitted(true)
    } catch (err: any) {
      setErrorMessage(
        err?.message || "Gửi bưu thiếp thất bại, bạn vui lòng thử lại nhé."
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = () => {
    setSubmitted(false)
    setErrorMessage(null)
    setFormData({
      name: initialCustomer?.name || "",
      email: initialCustomer?.email || "",
      phone: initialCustomer?.phone || "",
      message: "",
    })
  }

  return (
    <div
      className="relative w-full min-h-[calc(100vh-110px)] flex items-center justify-center py-14 lg:py-20 px-4 lg:px-8 text-[#7A0B1D]"
      style={BE_VIETNAM_FONT}
    >
      {/* Hiệu ứng giấy nhăn nhẹ phủ toàn màn hình */}
      <CrinkledPaperOverlay />

      {/* KHỐI POSTCARD CHÍNH */}
      <div className="relative z-10 w-full max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="postcard-form"
              initial={{ opacity: 0, y: 28, rotate: -1.2, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full bg-[#F4EBD7] text-[#7A0B1D] shadow-[0_22px_55px_rgba(24,48,72,0.24)] border border-[#7A0B1D]/20 px-6 sm:px-10 lg:px-12 py-8 sm:py-10 lg:py-12"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(122, 11, 29, 0.045) 1px, transparent 0)",
                backgroundSize: "18px 18px",
              }}
            >
              {/* LƯỚI 2 CỘT CỦA POSTCARD */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-stretch">
                {/* CỘT TRÁI: NỘI DUNG BƯU THIẾP */}
                <div className="lg:col-span-5 lg:pr-10 flex flex-col justify-between lg:border-r lg:border-[#7A0B1D]/35">
                  <div>
                    <p className="font-serif text-2xl sm:text-3xl tracking-[0.18em] uppercase text-[#7A0B1D]">
                      Liên hệ
                    </p>
                    <p className="text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#7A0B1D]/70 mt-1">
                      This space for writing messages
                    </p>
                  </div>

                  <div className="my-8 lg:my-10 space-y-4">
                    <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#7A0B1D] leading-tight">
                      Dear NoelHouse,
                    </h2>
                    <p className="text-sm sm:text-base text-[#7A0B1D]/85 leading-relaxed">
                      Gửi đôi dòng nhắn nhủ, thắc mắc về sản phẩm trang trí Giáng
                      sinh hoặc yêu cầu đặt hàng riêng cho chúng mình nhé.
                    </p>
                    <div className="pt-2 space-y-1.5 text-xs sm:text-sm text-[#7A0B1D]/85">
                      <p>
                        <span className="font-semibold">Địa chỉ:</span> Quận 10,
                        TP. Hồ Chí Minh
                      </p>
                      <p>
                        <span className="font-semibold">Giờ mở cửa:</span> 10:00
                        – 22:00 (Hằng ngày)
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <p className="font-serif italic text-lg sm:text-xl text-[#7A0B1D]">
                      Warm wishes,
                    </p>
                    <p className="font-serif italic text-base sm:text-lg text-[#7A0B1D]/85">
                      NoelHouse Team
                    </p>
                  </div>
                </div>

                {/* CỘT PHẢI: TEM THƯ & CÁC DÒNG INPUT */}
                <div className="lg:col-span-7 lg:pl-10 flex flex-col justify-between">
                  {/* Góc trên bên phải: Tem & Dấu mộc */}
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#7A0B1D]/65 pt-2">
                      To: NoelHouse Studio
                    </span>
                    <VintagePostageStamp />
                  </div>

                  {/* Form giữ nguyên các trường nhập liệu */}
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-4 text-sm sm:text-base"
                    style={BE_VIETNAM_FONT}
                  >
                    <div className="border-b border-[#7A0B1D]/45 focus-within:border-[#7A0B1D] transition-colors pb-1">
                      <label className="sr-only">Họ và tên</label>
                      <input
                        type="text"
                        required
                        placeholder="Họ và tên của bạn..."
                        className="w-full bg-transparent outline-none text-[#7A0B1D] placeholder-[#7A0B1D]/50 py-1.5 italic"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="border-b border-[#7A0B1D]/45 focus-within:border-[#7A0B1D] transition-colors pb-1">
                        <label className="sr-only">Email</label>
                        <input
                          type="email"
                          required
                          placeholder="Email liên hệ..."
                          className="w-full bg-transparent outline-none text-[#7A0B1D] placeholder-[#7A0B1D]/50 py-1.5 italic"
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                        />
                      </div>

                      <div className="border-b border-[#7A0B1D]/45 focus-within:border-[#7A0B1D] transition-colors pb-1">
                        <label className="sr-only">Số điện thoại</label>
                        <input
                          type="tel"
                          placeholder="Số điện thoại (tùy chọn)..."
                          className="w-full bg-transparent outline-none text-[#7A0B1D] placeholder-[#7A0B1D]/50 py-1.5 italic"
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    {/* Ô lời nhắn kẻ dòng giống giấy viết thư */}
                    <div className="pt-1">
                      <label className="sr-only">Lời nhắn</label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Viết lời nhắn của bạn tại đây..."
                        className="w-full bg-transparent outline-none text-[#7A0B1D] placeholder-[#7A0B1D]/50 resize-none italic leading-[2.1rem]"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(to bottom, transparent 0px, transparent calc(2.1rem - 1px), rgba(122, 11, 29, 0.45) calc(2.1rem - 1px), rgba(122, 11, 29, 0.45) 2.1rem)",
                        }}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                      />
                    </div>

                    {errorMessage && (
                      <p className="text-xs font-medium text-red-700">
                        {errorMessage}
                      </p>
                    )}

                    {/* Chân bưu thiếp: Nút gửi + Con dấu nhỏ góc dưới phải */}
                    <div className="pt-4 flex items-center justify-between gap-4">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-7 py-2.5 bg-[#7A0B1D] text-[#F4EBD7] font-medium text-sm tracking-wide rounded-sm hover:bg-[#590714] transition-colors duration-300 shadow-sm cursor-pointer disabled:opacity-60"
                        style={BE_VIETNAM_FONT}
                      >
                        {submitting ? "Đang gửi..." : "Gửi bưu thiếp"}
                      </button>

                      {/* Con dấu hoa tuyết nhỏ ở góc phải */}
                      <div
                        aria-hidden="true"
                        className="w-9 h-9 rounded-full border border-[#7A0B1D]/65 flex items-center justify-center text-[#7A0B1D]/80 select-none"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        >
                          <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
                        </svg>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          ) : (
            /* TRẠNG THÁI SAU KHI GỬI THÀNH CÔNG */
            <motion.div
              key="postcard-submitted"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-3xl mx-auto bg-[#F4EBD7] text-[#7A0B1D] shadow-[0_22px_55px_rgba(24,48,72,0.24)] border border-[#7A0B1D]/20 px-8 sm:px-14 py-12 sm:py-16 text-center"
            >
              <div className="flex justify-center mb-5">
                <VintagePostageStamp />
              </div>
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#7A0B1D]/75">
                Bưu thiếp đã được gửi đi
              </span>
              <h2
                className="text-2xl sm:text-3xl font-semibold text-[#7A0B1D] mt-2"
                style={BE_VIETNAM_FONT}
              >
                Cảm ơn bạn đã gửi lời nhắn!
              </h2>
              <p className="text-sm sm:text-base text-[#7A0B1D]/85 max-w-md mx-auto leading-relaxed mt-3">
                Cảm ơn{" "}
                <span className="font-semibold text-[#7A0B1D]">
                  {formData.name || "bạn"}
                </span>{" "}
                đã gửi thư cho Noel House. Chúng mình đã nhận được thông tin và
                sẽ sớm phản hồi lại bạn nhé!
              </p>
              <div className="pt-6">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-7 py-2.5 rounded-sm bg-[#7A0B1D] text-[#F4EBD7] font-medium text-sm hover:bg-[#590714] transition-colors cursor-pointer"
                  style={BE_VIETNAM_FONT}
                >
                  Viết bưu thiếp khác
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}