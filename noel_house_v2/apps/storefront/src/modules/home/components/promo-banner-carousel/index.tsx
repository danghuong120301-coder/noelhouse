"use client"

import React, { useState, useEffect, useCallback } from "react"
import Link from "next/link"

interface PromoBannerItem {
  id: string
  imageSrc: string
  alt: string
  href: string
  title: string
  badge?: string
  description?: string
}

const BE_VIETNAM_FONT: React.CSSProperties = {
  fontFamily: "var(--font-be-vietnam-pro), 'Be Vietnam Pro', sans-serif",
}

const AUTO_PLAY_INTERVAL = 4000 // Tự động lướt sau mỗi 4 giây

// TODO: Điền đường dẫn ảnh banner của bạn vào imageSrc (ví dụ: "/images/banners/banner-1.png")
const PROMO_BANNERS: PromoBannerItem[] = [
  {
    id: "promo-join100",
    imageSrc: "/images/banner-promo-1.jpg",
    alt: "Chào đón thành viên mới - Voucher 100k - Nhập mã JOIN100",
    href: "/vn/store",
    title: "Giảm 100.000đ cho khách đăng ký lần đầu — Mã JOIN100",
    badge: "Ưu đãi 01 / 03",
    description: "Áp dụng tại bước thanh toán khi đăng ký tài khoản lần đầu tại Noel House.",
  },
  {
    id: "promo-sale70",
    imageSrc: "/images/banner-promo-2.jpg",
    alt: "Sale Up To 70% toàn bộ sản phẩm trong tháng 12",
    href: "/vn/store",
    title: "Sale Up To 70% toàn bộ sản phẩm tháng 12",
    badge: "Ưu đãi 02 / 03",
    description: "Ưu đãi mùa lễ hội áp dụng cho các sản phẩm decor và quà tặng xuyên suốt tháng 12.",
  },
  {
    id: "promo-gifts",
    imageSrc: "/images/banner-promo-3.jpg",
    alt: "Freeship & tặng thiệp viết tay từ 1.500.000đ cùng quà tặng theo hóa đơn",
    href: "/vn/store",
    title: "Freeship & Thiệp viết tay từ 1.500.000đ + Quà tặng theo hóa đơn",
    badge: "Ưu đãi 03 / 03",
    description: "500k bánh quy Giáng sinh • 1.000k vớ điều ước decor • 2.000k+ thông mini 15cm để bàn.",
  },
]

export default function PromoBannerCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)

  const total = PROMO_BANNERS.length

  const goToSlide = useCallback(
    (targetIndex: number) => {
      const normalized = ((targetIndex % total) + total) % total
      if (normalized === activeIndex) return
      setActiveIndex(normalized)
    },
    [activeIndex, total]
  )

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total)
  }, [total])

  // Tự động trượt sau mỗi 4 giây (tạm dừng khi hover vào banner)
  useEffect(() => {
    if (isPaused || total <= 1) return

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total)
    }, AUTO_PLAY_INTERVAL)

    return () => clearInterval(interval)
  }, [isPaused, total, activeIndex])

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0]?.clientX ?? null)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return
    const touchEndX = e.changedTouches[0]?.clientX ?? touchStartX
    const diffX = touchStartX - touchEndX

    if (Math.abs(diffX) > 45) {
      if (diffX > 0) {
        handleNext()
      } else {
        handlePrev()
      }
    }
    setTouchStartX(null)
  }

  return (
    <section
      aria-label="Banner chương trình khuyến mãi"
      style={BE_VIETNAM_FONT}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full bg-[#EFE8D8] pt-0 pb-0"
    >
      {/* Khung banner full viewport dính sát 2 mép trái/phải */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full aspect-[2/1] max-h-[760px] overflow-hidden bg-[#0F2E24] -mt-px"
      >
        {/* Track trượt ngang liên tục: giữ sẵn toàn bộ slide để không bị giật/nhá nền khi chuyển */}
        <div
          className="flex w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
          }}
        >
          {PROMO_BANNERS.map((banner) => (
            <div key={banner.id} className="w-full h-full shrink-0">
              <Link
                href={banner.href}
                aria-label={banner.alt}
                className="block w-full h-full"
              >
                {banner.imageSrc ? (
                  <img
                    src={banner.imageSrc}
                    alt={banner.alt}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-center select-none"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 sm:px-12 bg-gradient-to-br from-[#0F2E24] via-[#173f32] to-[#0b221a] text-[#EFE8D8]">
                    {banner.badge && (
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DFBA73] mb-2">
                        {banner.badge}
                      </span>
                    )}
                    <p className="text-lg sm:text-2xl lg:text-3xl font-semibold max-w-2xl leading-snug">
                      {banner.title}
                    </p>
                    {banner.description && (
                      <p className="text-xs sm:text-sm text-[#EFE8D8]/80 max-w-xl mt-2">
                        {banner.description}
                      </p>
                    )}
                    <span className="mt-4 inline-block text-[11px] font-medium uppercase tracking-wider px-3.5 py-1.5 border border-[#DFBA73]/60 text-[#DFBA73]">
                      Điền imageSrc để hiển thị banner thiết kế của bạn
                    </span>
                  </div>
                )}
              </Link>
            </div>
          ))}
        </div>

        {/* Dấu < trần bên trái */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Banner khuyến mãi trước"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 p-1.5 text-[#EFE8D8]/75 hover:text-[#DFBA73] hover:-translate-x-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)] transition-all items-center justify-center cursor-pointer"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* Dấu > trần bên phải */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Banner khuyến mãi tiếp theo"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 p-1.5 text-[#EFE8D8]/75 hover:text-[#DFBA73] hover:translate-x-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)] transition-all items-center justify-center cursor-pointer"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Chấm tròn nằm trực tiếp trên đáy banner (không thanh pill bao quanh) */}
        <div
          className="absolute bottom-3.5 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5"
          role="tablist"
          aria-label="Chọn banner khuyến mãi"
        >
          {PROMO_BANNERS.map((banner, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={banner.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Xem banner ${idx + 1}: ${banner.alt}`}
                onClick={() => goToSlide(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)] cursor-pointer ${
                  isActive
                    ? "w-7 bg-[#DFBA73]"
                    : "w-2.5 bg-[#EFE8D8]/60 hover:bg-[#EFE8D8]"
                }`}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}