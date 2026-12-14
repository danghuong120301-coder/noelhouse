"use client"
import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type CollectionProductItem = {
  id: string
  name: string
  subtitleEn?: string
  price: string
  image: string
  href: string
}

export type CollectionTabItem = {
  id: string
  handle: string
  title: string
  tagline: string
  products: CollectionProductItem[]
}

type CardTheme = {
  panelBg: string
  subText: string
  priceText: string
  borderAccent: string
}

const SHARED_COLLECTION_HREF = "/collections/cam-hung-le-hoi"

const DEFAULT_THREE_CARDS: CollectionProductItem[] = [
  {
    id: "bst-1",
    name: "Nến Thơm Quế Hồi",
    subtitleEn: "Cinnamon Spice Candle",
    price: "320.000đ",
    image: "/images/bst-1-set-1.jpg",
    href: SHARED_COLLECTION_HREF,
  },
  {
    id: "bst-2",
    name: "Cốc Sứ Giáng Sinh 2026",
    subtitleEn: "2026 Holiday Ceramic Mug",
    price: "480.000đ",
    image: "/images/bst-2-set-2.jpg",
    href: SHARED_COLLECTION_HREF,
  },
  {
    id: "bst-3",
    name: "Thông Tỉa Hình Gấu",
    subtitleEn: "Teddy Pine Tree",
    price: "650.000đ",
    image: "/images/bst-3-set-3.jpg",
    href: SHARED_COLLECTION_HREF,
  },
]

const CREAM_THEME: CardTheme = {
  panelBg: "bg-[#E8DCC4] text-[#4A121D]",
  subText: "text-[#4A121D]/70",
  priceText: "text-[#800020]",
  borderAccent: "border-[#4A121D]/20",
}

const BURGUNDY_THEME: CardTheme = {
  panelBg: "bg-[#800020] text-[#EFE9DC]",
  subText: "text-[#EFE9DC]/75",
  priceText: "text-[#DFBA73]",
  borderAccent: "border-[#EFE9DC]/25",
}

const GINGERBREAD_THEME: CardTheme = {
  panelBg: "bg-[#CE8A39] text-[#4A121D]",
  subText: "text-[#4A121D]/75",
  priceText: "text-[#4A121D]",
  borderAccent: "border-[#4A121D]/25",
}

const CARD_THEMES: CardTheme[] = [
  CREAM_THEME,
  BURGUNDY_THEME,
  GINGERBREAD_THEME,
]

export default function CollectionsShowcase({
  collections,
}: {
  collections?: CollectionTabItem[]
}) {
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null)

  const headerTitleRef = useRef<HTMLDivElement | null>(null)
const [isHeaderInView, setIsHeaderInView] = useState(false)

useEffect(() => {
  const el = headerTitleRef.current
  if (!el) return

  const observer = new IntersectionObserver(
    ([entry]) => {
      setIsHeaderInView(entry.isIntersecting)
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -20px 0px",
    }
  )

  observer.observe(el)
  return () => observer.disconnect()
}, [])

  const cardsFromCollections =
    collections && collections.length > 0
      ? collections.flatMap((col) => col.products).slice(0, 3)
      : []

  const threeCards =
    cardsFromCollections.length === 3
      ? cardsFromCollections.map((item) => ({
          ...item,
          href: SHARED_COLLECTION_HREF,
        }))
      : DEFAULT_THREE_CARDS

  return (
    <section
      className="relative w-full bg-[#0F2E24] text-[#EFE9DC] pt-36 pb-28 px-6 md:px-16 overflow-hidden"
      style={{
        fontFamily:
          "var(--font-be-vietnam-pro), 'Be Vietnam Pro', 'Inter', Arial, sans-serif",
      }}
    >
      <div className="max-w-7xl mx-auto">
{/* Phần tiêu đề: Bộ sưu tập bên trái, Cảm hứng mùa lễ hội bên phải */}
<div
  ref={headerTitleRef}
  className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 mb-12 border-b border-[#EFE9DC]/15 overflow-visible"
>
  <span
    className="text-sm md:text-base uppercase tracking-[0.28em] text-[#DFBA73] font-medium pl-1"
    style={{
      opacity: isHeaderInView ? 1 : 0,
      transform: isHeaderInView
        ? "translate3d(0, 0, 0)"
        : "translate3d(-80px, 0, 0)",
      transition:
        "transform 1400ms cubic-bezier(0.16, 1, 0.3, 1), opacity 1100ms ease-out",
      willChange: "transform, opacity",
    }}
  >
    Bộ Sưu Tập Tuyển Chọn
  </span>

  <h2
    className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-[#EFE9DC] md:text-right pr-2"
    style={{
      opacity: isHeaderInView ? 1 : 0,
      transform: isHeaderInView
        ? "translate3d(0, 0, 0)"
        : "translate3d(80px, 0, 0)",
      transition:
        "transform 1400ms cubic-bezier(0.16, 1, 0.3, 1) 180ms, opacity 1100ms ease-out 180ms",
      willChange: "transform, opacity",
    }}
  >
    Cảm hứng{" "}
    <span className="italic font-normal text-[#DFBA73]">
      mùa lễ hội
    </span>
  </h2>
</div>

        {/* 3 thẻ đại diện cho 3 bộ sưu tập nằm cùng 1 hàng, cân đều 2 mép */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-5 lg:gap-6">
          {threeCards.map((item, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length]
            const isHovered = hoveredCardId === item.id
            const anotherHovered =
              hoveredCardId !== null && hoveredCardId !== item.id

            const cardSpanClass = isHovered
              ? "lg:col-span-6"
              : anotherHovered
              ? "lg:col-span-3"
              : "lg:col-span-4"

            const panelWidthClass = isHovered ? "w-full sm:w-[40%]" : "w-full"

            const nameLines = item.name.trim().split(/\s+/)
            const subtitleLines = item.subtitleEn?.trim().split(/\s+/) ?? []

            return (
              <div
                key={`${item.id}-${idx}`}
                onMouseEnter={() => setHoveredCardId(item.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                className={`w-full min-w-0 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${cardSpanClass}`}
              >
                <div className="flex flex-col sm:flex-row h-full min-h-[440px] md:min-h-[500px] overflow-hidden">
                  {/* Cột màu bên trái */}
                  <div
                    className={`relative z-10 min-w-0 overflow-hidden px-4 md:px-5 py-6 flex flex-col justify-between min-h-[440px] md:min-h-[500px] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 ${
                      theme.panelBg
                    } ${panelWidthClass}`}
                  >
                    <span
                      className={`text-xs font-semibold tracking-[0.25em] ${theme.subText}`}
                    >
                      0{idx + 1}
                    </span>

<div className="my-auto py-4">
  <h3 className="flex flex-col items-start text-left text-xl sm:text-2xl xl:text-3xl font-bold leading-[1.08] tracking-tight select-none">
    {nameLines.map((line, lineIdx) => (
      <span key={lineIdx} className="whitespace-nowrap">
        {line}
      </span>
    ))}
  </h3>

  {subtitleLines.length > 0 && (
    <p
      aria-label={item.subtitleEn}
      className={`mt-3 flex flex-col items-start text-left text-xs sm:text-sm font-normal tracking-[0.03em] leading-[1.15] select-none ${theme.subText}`}
    >
      {subtitleLines.map((word, wordIdx) => (
        <span key={wordIdx} className="whitespace-nowrap">
          {word}
        </span>
      ))}
    </p>
  )}

  <p
    className={`mt-4 text-sm font-semibold tabular-nums ${theme.priceText}`}
  >
    {item.price}
  </p>
</div>

                    <div
                      className={`pt-3.5 border-t text-xs uppercase tracking-[0.18em] ${theme.borderAccent}`}
                    >
                      <LocalizedClientLink
                        href={item.href}
                        className="font-semibold hover:underline underline-offset-4 whitespace-nowrap"
                      >
                        Xem BST →
                      </LocalizedClientLink>
                    </div>
                  </div>

                  {/* Khung ảnh bên phải: ẩn khi chưa hover, trượt hiện ra khi hover */}
                  <div
                    style={{
                      clipPath: isHovered
                        ? "inset(0% 0% 0% 0%)"
                        : "inset(0% 0% 0% 100%)",
                    }}
                    className={`relative z-0 flex-1 min-w-0 min-h-[260px] sm:min-h-full bg-[#163D30] overflow-hidden transition-[clip-path,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHovered
                        ? "opacity-100 pointer-events-auto"
                        : "opacity-0 pointer-events-none"
                    }`}
                  >
                    <div
                      className={`relative w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                        isHovered ? "translate-x-0" : "-translate-x-6"
                      }`}
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        quality={95}
                        sizes="(max-width: 1024px) 100vw, 460px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}