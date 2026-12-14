'use client'

import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

// Danh sách đánh giá từ khách hàng + màu nền riêng từng thẻ (không bo góc)
const testimonials = [
  {
    id: 'test-1',
    quote:
      'Cây thông tươi của Noel House giữ được xanh nguyên vẹn suốt cả tháng lễ hội, nhà lúc nào cũng ngập tràn hương thơm tự nhiên dễ chịu.',
    author: 'Chị Minh Anh',
    location: 'Quận 2, TP.HCM',
    product: 'Fresh Nordic Pine',
    image: '/images/caythong.png',
    avatar: '/images/minh-anh.png',
    cardBg: '#F7CDDB',
  },
  {
    id: 'test-2',
    quote:
      'Hũ nến thơm có tầng hương gỗ và quế rất tinh tế. Buổi tối bật nến lên, không gian nhà trở nên ấm áp và thư thái vô cùng.',
    author: 'Anh Hoàng Nam',
    location: 'Quận 1, TP.HCM',
    product: 'Scented Candle Set',
    image: '/images/nenthom.png',
    avatar: '/images/hoang-nam.png',
    cardBg: '#9DB4C4',
  },
  {
    id: 'test-3',
    quote:
      'Vòng nguyệt quế treo cửa rất chỉn chu và sang trọng. Nhận hàng mở ra mà thơm mùi lá khô tự nhiên, khách đến chơi nhà ai cũng khen.',
    author: 'Chị Thảo Nguyên',
    location: 'Phú Mỹ Hưng, Quận 7',
    product: 'Handcrafted Wreath',
    image: '/images/vong.png',
    avatar: '/images/thao-nguyen.png',
    cardBg: '#a47864',
  },
]

function CustomerAvatar({ src, name }: { src?: string; name: string }) {
  const [hasError, setHasError] = useState(false)
  const lastWord = name.trim().split(/\s+/).pop() ?? ''
  const initial = lastWord.charAt(0).toUpperCase()

  return (
    <div className="relative w-28 h-28 shrink-0 rounded-full overflow-hidden ring-2 ring-[#0F2E24]/30 bg-[#0F2E24]/10 flex items-center justify-center">
      {src && !hasError ? (
        <Image
          src={src}
          alt={`Ảnh khách hàng ${name}`}
          fill
          sizes="112px"
          className="object-cover"
          onError={() => setHasError(true)}
        />
      ) : (
        <span className="text-3xl font-serif font-semibold text-[#0F2E24]">
          {initial}
        </span>
      )}
    </div>
  )
}

export default function Customer() {
  const headerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const el = headerRef.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    const isOnScreen = rect.top < window.innerHeight && rect.bottom > 0

    if (!isOnScreen) setIsVisible(false)

    const showObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0, rootMargin: '0px 0px -20% 0px' }
    )

    const hideObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) setIsVisible(false)
      },
      { threshold: 0 }
    )

    showObserver.observe(el)
    hideObserver.observe(el)

    return () => {
      showObserver.disconnect()
      hideObserver.disconnect()
    }
  }, [])

  const wipeStyle: React.CSSProperties = {
    WebkitClipPath: isVisible ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
    clipPath: isVisible ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
    transform: isVisible ? 'translateY(0px)' : 'translateY(18px)',
    opacity: isVisible ? 1 : 0,
    transition:
      'clip-path 1200ms cubic-bezier(0.22, 1, 0.36, 1), -webkit-clip-path 1200ms cubic-bezier(0.22, 1, 0.36, 1), transform 1200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 700ms ease-out',
  }

  return (
    <section
      className="relative w-full bg-[#0F2E24] text-[#EFE9DC] py-28 px-6 md:px-16 font-sans"
    >
      <div className="max-w-7xl mx-auto">
        <div
          ref={headerRef}
          className="text-center max-w-4xl mx-auto mb-20"
          style={wipeStyle}
        >
          <h2
            className="text-4xl md:text-6xl font-bold tracking-tight text-[#FFF5E1] leading-tight mb-4"
            style={{
              fontFamily:
                "var(--font-be-vietnam-pro), 'Be Vietnam Pro', sans-serif",
            }}
          >
            Góc nhìn khách hàng
          </h2>
          <p className="text-sm md:text-base font-light text-[#EFE9DC]/80 leading-relaxed md:whitespace-nowrap">
            Lắng nghe những chia sẻ và cảm nhận từ các gia đình đã lựa chọn Noel House cho mùa lễ hội của mình.
          </p>
        </div>

        {/* Lưới hiển thị các thẻ đánh giá (3 cột, nền trơn, không bo góc) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          {testimonials.map((item) => (
            <div
              key={item.id}
              style={{ backgroundColor: item.cardBg }}
              className="group relative rounded-none text-[#0F2E24] p-8 md:p-10 border border-[#0F2E24]/15 hover:border-[#0F2E24]/40 transition-all duration-500 flex flex-col justify-between hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.38)]"
            >
              <div>
                {/* Avatar khách hàng */}
                <div className="flex justify-center mb-6">
                  <CustomerAvatar src={item.avatar} name={item.author} />
                </div>

                {/* Dấu ngoặc kép nghệ thuật */}
                <div className="text-5xl font-serif text-[#0F2E24]/80 leading-none mb-6 opacity-85 group-hover:opacity-100 transition-opacity">
                  “
                </div>

                {/* Nội dung đánh giá */}
                <p className="text-base md:text-lg font-normal text-[#0F2E24]/90 leading-relaxed italic mb-8">
                  {item.quote}
                </p>
              </div>

              {/* Thông tin khách hàng & Sản phẩm */}
              <div className="pt-6 border-t border-[#0F2E24]/20 flex items-center justify-between">
                <div className="min-w-0">
                  <h4 className="text-base font-serif font-semibold text-[#0F2E24]">
                    {item.author}
                  </h4>
                  <span className="text-xs text-[#0F2E24]/70 font-normal block mt-0.5">
                    {item.location}
                  </span>
                </div>

                {/* Nhãn nhỏ tên sản phẩm */}
                <span className="ml-3 shrink-0 text-[10px] uppercase tracking-wider px-3 py-1 bg-[#0F2E24]/10 text-[#0F2E24] font-medium border border-[#0F2E24]/25">
                  {item.product}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Hashtag bên dưới */}
        <div className="text-center mt-16">
          <p className="text-xs md:text-sm uppercase tracking-[0.25em] text-[#EFE9DC]/80 font-light">
            Chia sẻ khoảnh khắc Giáng sinh của bạn cùng{' '}
            <span className="font-semibold text-[#8C6F54]">
              #NoelHouseMoment
            </span>
          </p>
        </div>
      </div>

      {/* Hình trang trí ở cạnh phải */}
      <div className="absolute -bottom-32 md:-bottom-48 -right-6 md:-right-10 z-30 pointer-events-none select-none w-40 md:w-[22rem] h-40 md:h-[22rem] drop-shadow-2xl">
        <Image
          src="/images/no.png"
          alt="Christmas Bauble Accent"
          fill
          className="object-contain"
        />
      </div>
    </section>
  )
}