"use client"

import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

const DEFAULT_GIFTBOX_HREF = "/categories/giftbox"

type GiftSetCard = {
  id: string
  name: string
  subtitle: string
  price: string
  image: string
  href: string
}

const getFallbackGiftSets = (categoryHref: string): GiftSetCard[] => [
  {
    id: "nordic-warmth-box",
    name: "Nordic Warmth Set",
    subtitle: "Nến thơm & Trà thảo mộc",
    price: "1.250.000đ",
    image: "/images/set_1.png",
    href: categoryHref,
  },
  {
    id: "pine-wreath-deluxe",
    name: "Silent Night Deluxe",
    subtitle: "Cây thông mini & Đèn LED",
    price: "1.850.000đ",
    image: "/images/set_2.png",
    href: categoryHref,
  },
  {
    id: "cozy-winter-hamper",
    name: "Cozy Winter Box",
    subtitle: "Vòng nguyệt quế & Quả thông",
    price: "950.000đ",
    image: "/images/set_3.png",
    href: categoryHref,
  },
  {
    id: "festive-glow-edition",
    name: "Festive Glow Edition",
    subtitle: "Bộ sưu tập trang trí cao cấp",
    price: "2.400.000đ",
    image: "/images/set_4.png",
    href: categoryHref,
  },
]

const formatPrice = (amount: number, currencyCode?: string | null) => {
  if (currencyCode?.toLowerCase() === "vnd") {
    return `${new Intl.NumberFormat("vi-VN", {
      maximumFractionDigits: 0,
    }).format(amount)}đ`
  }

  return currencyCode
    ? convertToLocale({ amount, currency_code: currencyCode })
    : `${amount}`
}

const buildCardsFromProducts = (
  products: HttpTypes.StoreProduct[],
  categoryHref: string
): GiftSetCard[] =>
  products.map((product) => {
    const variant = product.variants?.[0]
    const priceAmount = variant?.calculated_price?.calculated_amount
    const priceCurrency = variant?.calculated_price?.currency_code

    return {
      id: product.id,
      name: product.title,
      subtitle: product.subtitle || "Bộ quà tặng Noel House",
      price:
        priceAmount != null ? formatPrice(priceAmount, priceCurrency) : "",
      image: product.thumbnail || "/images/set_1.png",
      href: product.handle ? `/products/${product.handle}` : categoryHref,
    }
  })

export default function FeaturedGiftSets({
  products = [],
  categoryHref = DEFAULT_GIFTBOX_HREF,
}: {
  products?: HttpTypes.StoreProduct[]
  categoryHref?: string
}) {
  const [isVisible, setIsVisible] = useState(false)
  const headerRef = useRef<HTMLDivElement>(null)

  const cards: GiftSetCard[] =
    products.length > 0
      ? buildCardsFromProducts(products, categoryHref)
      : getFallbackGiftSets(categoryHref)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
      },
      {
        threshold: 0.2,
      }
    )

    if (headerRef.current) {
      observer.observe(headerRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <section className="relative w-full bg-[#E9D4C3] text-[#0F2E24] py-28 px-6 md:px-16 font-sans">
       
      {/* Đường line mảnh màu đỏ đô họa tiết Giáng sinh cắt ngang giữa 2 section */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mx-6 md:-mx-16 -mt-14 md:-mt-16 mb-10 select-none text-[#7A0B1D]"
      >
        <div className="max-w-7xl mx-auto px-6 md:px-16">
          <div className="flex items-center gap-3">
            {/* Đường line mảnh bên trái */}
            <div className="flex-1 h-px bg-[#7A0B1D]/55" />

            {/* Cụm họa tiết Giáng sinh nhỏ gọn ở giữa (bông tuyết & ngôi sao mảnh) */}
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="w-1 h-1 rounded-full bg-[#7A0B1D]/65" />
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-85"
              >
                <line x1="12" y1="2" x2="12" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="5" y1="5" x2="19" y2="19" />
                <line x1="19" y1="5" x2="5" y2="19" />
              </svg>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="opacity-80"
              >
                <path d="M12 2.5l2.7 6.2 6.8.6-5.2 4.4 1.6 6.6L12 17.2l-5.9 3.1 1.6-6.6-5.2-4.4 6.8-.6L12 2.5z" />
              </svg>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-85"
              >
                <line x1="12" y1="2" x2="12" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="5" y1="5" x2="19" y2="19" />
                <line x1="19" y1="5" x2="5" y2="19" />
              </svg>
              <span className="w-1 h-1 rounded-full bg-[#7A0B1D]/65" />
            </div>

            {/* Đường line mảnh bên phải */}
            <div className="flex-1 h-px bg-[#7A0B1D]/55" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
      {/* Phần Tiêu đề chính tích hợp hiệu ứng Scroll Reveal */}
      <div
        ref={headerRef}
        className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-14 border-b border-[#0F2E24]/15 transition-all duration-1000 ease-out ${
          isVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-xl">
          <span className="text-sm md:text-base uppercase tracking-[0.28em] text-[#800020] font-semibold block mb-3">
            Món Quà Ý Nghĩa
          </span>
          <p className="text-sm md:text-base font-normal text-[#0F2E24]/80 leading-relaxed">
            Trao gửi ấm áp và sự tinh tế qua những hộp quà Giáng sinh được chăm chút tỉ mỉ từng chi tiết, sẵn sàng thay bạn nhắn gửi yêu thương.
          </p>
        </div>

        <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-[#0F2E24] md:text-right shrink-0">
          Hộp quà{" "}
          <span className="italic font-normal text-[#800020]">
            dành cho bạn
          </span>
        </h2>
      </div>
        {/* Grid các sản phẩm nằm sát nhau, hình ảnh to bản & hiệu ứng hover trồi chữ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3">
          {cards.map((item) => (
            <LocalizedClientLink
              key={item.id}
              href={item.href}
              aria-label={item.name}
              className="group relative flex flex-col overflow-hidden rounded-xl bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DFBA73]"
            >
              {/* Khung chứa ảnh sản phẩm (Hiển thị to bản, tràn viền) */}
              <div className="relative w-full h-[420px] md:h-[480px] overflow-hidden rounded-xl">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Lớp phủ màu tối nhẹ (overlay) khi hover giúp chữ hiển thị sắc nét hơn */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2E24]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 max-lg:opacity-100 transition-opacity duration-300 pointer-events-none" />
              </div>

              {/* Cụm thông tin sản phẩm: trồi lên khi hover trên desktop,
                  và luôn hiển thị trên mobile/tablet */}
              <div className="absolute bottom-0 left-0 right-0 p-6 z-20 flex flex-col items-center text-center transform translate-y-6 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 max-lg:translate-y-0 max-lg:opacity-100 transition-all duration-500 ease-out pointer-events-none">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#EFE9DC]/80 block mb-1 drop-shadow-[1px_1px_2px_rgba(0,0,0,0.8)]">
                  {item.subtitle}
                </span>
                <h3
                  className="text-sm md:text-base font-normal text-white mb-2 leading-snug drop-shadow-[1px_1px_3px_rgba(0,0,0,0.8)] antialiased"
                  style={{
                    fontFamily:
                      "var(--font-be-vietnam-pro), 'Be Vietnam Pro', 'Inter', Arial, sans-serif",
                  }}
                >
                  {item.name}
                </h3>
                <p
                  className="text-base font-medium text-[#FFD166] tracking-wide tabular-nums drop-shadow-[1px_1px_2px_rgba(0,0,0,0.8)]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {item.price}
                </p>
              </div>
            </LocalizedClientLink>
          ))}
        </div>

        {/* Link xem tất cả hộp quà */}
        <div className="text-center mt-6 md:mt-12">
          <LocalizedClientLink
            href={categoryHref}
            className="inline-flex items-center gap-3 text-sm uppercase tracking-[0.25em] font-semibold text-[#0F2E24] border-b-2 border-[#0F2E24] pb-1 hover:text-[#5C061C] hover:border-[#5C061C] transition-colors"
          >
            <span>Xem tất cả hộp quà</span>
            <span>→</span>
          </LocalizedClientLink>
        </div>
      </div>

      {/* ================= HÌNH PNG TÁCH NỀN ĐẶT Ở MÉP RANH GIỚI GIỮA 2 SECTION ================= */}
      <div className="absolute -bottom-32 md:-bottom-48 left-4 md:left-10 z-50 pointer-events-none select-none w-64 md:w-96 h-64 md:h-96 drop-shadow-2xl">
        <Image
          src="/images/pic_3.png"
          alt="Christmas Accent"
          fill
          className="object-contain"
        />
      </div>
    </section>
  )
}