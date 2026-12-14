'use client'

import Image from 'next/image'
import React, { useEffect, useRef, useState } from 'react'

const commitments = [
  {
    id: 'handcrafted',
    number: '01',
    title: 'Tuyển Chọn Thủ Công',
    englishTitle: 'Handcrafted Quality',
    description:
      'Từng nhành thông tươi, hũ nến thơm và vòng nguyệt quế đều được chăm chút tỉ mỉ từ nguồn nguyên liệu tự nhiên cao cấp nhất.',
    badge: null,
    bgImage: '/images/commit-1.png',
    activeBg: '#7A2234',
    titleColor: '#F4C7D0',
    subTextColor: '#EFE9DC',
  },
  {
    id: 'safe-delivery',
    number: '02',
    title: 'Giao Hàng An Toàn',
    englishTitle: 'Express & Safe Delivery',
    description:
      'Đóng gói chuyên dụng giữ thông luôn tươi mới và bảo vệ đồ trang trí thuỷ tinh nguyên vẹn suốt quá trình vận chuyển.',
    badge: null,
    bgImage: '/images/commit-2.png',
    activeBg: '#BC8A18',
    titleColor: '#FFF3C4',
    subTextColor: '#FFFDF7',
  },
  {
    id: 'home-styling',
    number: '03',
    title: 'Tư Vấn Trang Trí',
    englishTitle: 'Home Styling Support',
    description:
      'Đội ngũ Noel House sẵn sàng hỗ trợ tư vấn phối không gian Giáng sinh ấm áp và phù hợp riêng cho ngôi nhà của bạn.',
    badge: null,
    bgImage: '/images/commit-3.png',
    activeBg: '#452C1E',
    titleColor: '#E6C29F',
    subTextColor: '#EFE9DC',
  },
  {
    id: 'gift-wrapping',
    number: '04',
    title: 'Đóng Gói Sang Trọng',
    englishTitle: 'Premium Gift Wrapping',
    description:
      'Mỗi đơn hàng quà tặng đều kèm thiệp chúc mừng thiết kế riêng và hộp quà buộc nơ chỉn chu, sẵn sàng gửi trao người thương.',
    badge: null,
    bgImage: '/images/commit-4.jpg',
    activeBg: '#242323',
    titleColor: '#DFBA73',
    subTextColor: '#EFE9DC',
  },
]

export default function ServiceCommitments() {
  const [isVisible, setIsVisible] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const headerRef = useRef<HTMLDivElement>(null)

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

  const activeItem = commitments[activeIndex]

  return (
    <section className="relative w-full bg-[#E9D4C3] text-[#0F2E24] py-28 px-6 md:px-16 font-sans">
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Phần Tiêu đề chính tích hợp hiệu ứng Scroll Reveal */}
        <div
          ref={headerRef}
          className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-14 lg:mb-20 border-b border-[#0F2E24]/15 transition-all duration-1000 ease-out ${
            isVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-10'
          }`}
        >
          <div className="max-w-xl">
            <span className="text-sm md:text-base uppercase tracking-[0.28em] text-[#800020] font-semibold block mb-3">
              Trải Nghiệm An Tâm
            </span>
            <p className="text-sm md:text-base font-normal text-[#0F2E24]/80 leading-relaxed">
              Chúng tôi mang đến sự hoàn hảo từ sản phẩm đến trải nghiệm dịch vụ, cùng bạn lưu giữ trọn vẹn khoảnh khắc mùa lễ hội.
            </p>
          </div>

          <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-[#0F2E24] md:text-right shrink-0">
            Giá trị{' '}
            <span className="italic font-normal text-[#800020]">
              từ chúng tôi
            </span>
          </h2>
        </div>

        {/* Bố cục: danh sách cam kết bên trái + khung ảnh preview sticky bên phải */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* ============ CỘT TRÁI: DANH SÁCH 01 -> 04 ============ */}
          <div className="lg:col-span-7 flex flex-col gap-2.5">
            {commitments.map((item, index) => {
              const isActive = index === activeIndex
              const isHighlighted = isActive || hoveredIndex === index

              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isActive}
                  onMouseEnter={() => {
                    setHoveredIndex(index)
                    setActiveIndex(index)
                  }}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setActiveIndex(index)
                    }
                  }}
                  style={{
                    backgroundColor: isHighlighted ? item.activeBg : 'transparent',
                  }}
                  className={`group cursor-pointer rounded-xl border px-4 md:px-5 py-4 md:py-5 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B8912F]/50 ${
                    isHighlighted
                      ? 'border-transparent shadow-[0_12px_26px_-14px_rgba(15,46,36,0.45)]'
                      : 'border-[#0F2E24]/12 hover:border-[#0F2E24]/25'
                  }`}
                >
                  <div className="flex items-start gap-3.5 md:gap-4">
                    {/* Số thứ tự */}
                    <span
                      style={{
                        color: isHighlighted ? item.titleColor : undefined,
                      }}
                      className={`font-roboto text-2xl md:text-3xl leading-none tabular-nums pt-0.5 transition-colors duration-300 ${
                        isHighlighted ? '' : 'text-[#0F2E24]/30'
                      }`}
                    >
                      {item.number}
                    </span>

                    <div className="flex-1 min-w-0">
                      {/* Tiêu đề */}
                      <span
                        style={{
                          color: isHighlighted ? item.titleColor : '#0F2E24',
                          fontFamily:
                            "var(--font-be-vietnam-pro), 'Be Vietnam Pro', sans-serif",
                        }}
                        className="block text-lg md:text-xl font-semibold leading-snug transition-colors duration-300"
                      >
                        {item.title}
                      </span>

                      {/* Tên tiếng Anh */}
                      <span
                        style={{
                          color: isHighlighted ? item.subTextColor : undefined,
                        }}
                        className={`block mt-1 text-[10px] uppercase tracking-[0.24em] font-semibold transition-colors duration-300 ${
                          isHighlighted ? 'opacity-75' : 'text-[#0F2E24]/55'
                        }`}
                      >
                        {item.englishTitle}
                      </span>

                      {/* Mô tả */}
                      <p
                        style={{
                          color: isHighlighted ? item.subTextColor : undefined,
                        }}
                        className={`mt-2.5 text-sm leading-relaxed transition-colors duration-300 ${
                          isHighlighted
                            ? 'opacity-90 font-normal'
                            : 'text-[#0F2E24]/80 font-normal'
                        }`}
                      >
                        {item.description}
                      </p>

                      {/* Ảnh riêng cho mobile */}
                      <div className="lg:hidden relative mt-4 w-full aspect-[16/10] rounded-2xl overflow-hidden border border-[#0F2E24]/10">
                        <Image
                          src={item.bgImage}
                          alt={item.title}
                          fill
                          sizes="100vw"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* ============ CỘT PHẢI: KHUNG ẢNH PREVIEW (STICKY) ============ */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="sticky top-24">
              <div className="relative aspect-[4/5] w-full rounded-lg overflow-hidden border border-[#0F2E24]/10 shadow-[0_35px_60px_-35px_rgba(15,46,36,0.5)] bg-[#0F2E24]/5">
                {commitments.map((item, index) => (
                  <div
                    key={item.id}
                    className={`absolute inset-0 transition-all duration-700 ease-out ${
                      index === activeIndex
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-105'
                    }`}
                  >
                    <Image
                      src={item.bgImage}
                      alt={item.title}
                      fill
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                ))}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2E24]/80 via-[#0F2E24]/5 to-transparent" />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-7">
                  <span className="block text-[11px] uppercase tracking-[0.35em] text-[#DFBA73] mb-2">
                    {activeItem.number} / 04
                  </span>
                  <p className="font-roboto text-2xl text-[#EFE9DC] leading-snug">
                    {activeItem.title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}