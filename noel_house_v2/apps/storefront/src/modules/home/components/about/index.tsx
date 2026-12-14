'use client'

import React, { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)

export default function About() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const section = sectionRef.current
      const container = containerRef.current
      if (!section || !container) return

      const getScrollDistance = () =>
        Math.max(0, container.scrollWidth - window.innerWidth)

      const tween = gsap.to(container, {
        x: () => -getScrollDistance(),
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          pin: true,
          scrub: 0.25,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      const handleLoad = () => {
        ScrollTrigger.refresh()
      }

      window.addEventListener('load', handleLoad)

      return () => {
        window.removeEventListener('load', handleLoad)
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    },
    { scope: sectionRef }
  )

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#EFE9DC] text-[#0F2E24] font-sans"
    >
      {/* Container cuộn ngang chứa 4 khối nối tiếp nhau */}
      <div
        ref={containerRef}
        className="flex h-screen w-[400%] will-change-transform"
      >
        {/* ================= KHỐI 1: NỀN BE KEM - CÂY THÔNG ================= */}
        <div className="relative w-1/4 h-screen flex-shrink-0 bg-[#EFE9DC] text-[#0F2E24] flex items-center px-6 md:px-20 py-24 overflow-hidden z-10">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
            {/* Cột trái: Ảnh Cây thông */}
            <div className="lg:col-span-6 relative flex justify-center items-center">
              <div className="relative w-full h-[450px] md:h-[600px]">
                <Image
                  src="/images/caythong.png"
                  alt="Fresh Pine Noel House"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            {/* Cột phải: Nội dung & Button */}
            <div className="lg:col-span-6 flex flex-col justify-center z-20 items-start">
              <span className="text-xs md:text-sm uppercase tracking-[0.4em] text-[#0F2E24]/60 font-semibold mb-4">
                01 / Mùa thông thơm
              </span>
              <h2 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight text-[#0F2E24] leading-none mb-6">
                about our fresh pine
              </h2>
              <p className="text-base md:text-lg font-light text-[#0F2E24]/80 max-w-xl leading-relaxed mb-8">
                Mang không khí Giáng sinh Bắc Âu nguyên bản vào ngôi nhà của bạn với những nhành thông tươi tuyển chọn, tỏa hương thơm dịu mát và giữ độ xanh bền lâu suốt mùa lễ hội.
              </p>

              <Link
                href="/store?category=fresh-pine"
                className="group inline-flex items-center gap-3 px-8 py-4 bg-[#0F2E24] text-[#EFE9DC] font-medium tracking-[0.15em] text-sm uppercase rounded-full hover:bg-[#164234] transition-colors shadow-md"
              >
                <span>Thông Tươi</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* ================= KHỐI 2: NỀN XANH THÔNG - NẾN THƠM ================= */}
        <div className="relative w-1/4 h-screen flex-shrink-0 bg-[#0F2E24] text-[#EFE9DC] flex items-center px-6 md:px-20 py-32 overflow-hidden z-20">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
            {/* Cột trái: Nội dung & Button */}
            <div className="lg:col-span-6 flex flex-col justify-center z-20 items-start">
              <span className="text-xs md:text-sm uppercase tracking-[0.4em] text-[#DFBA73] font-semibold mb-4">
                02 / Trải Nghiệm Khứu Giác
              </span>
              <h2 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight text-[#EFE9DC] leading-none mb-6">
                scented candles
              </h2>
              <p className="text-base md:text-lg font-light text-[#DFBA73] max-w-xl leading-relaxed mb-8">
                Từng tầng hương ấm áp từ gỗ đàn hương, quế hồi và cam ngọt được cô đọng trong những hũ nến thủ công, thắp lên ngọn lửa bình yên và thư thái cho buổi tối mùa đông.
              </p>

              <Link
                href="/store?category=scented-candles"
                className="group inline-flex items-center gap-3 px-8 py-4 bg-[#DFBA73] text-[#0F2E24] font-medium tracking-[0.15em] text-sm uppercase rounded-full hover:bg-[#c9a65f] transition-colors shadow-md"
              >
                <span>Nến Thơm</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">
                  →
                </span>
              </Link>
            </div>

            {/* Cột phải: Ảnh Nến thơm */}
            <div className="lg:col-span-6 relative flex justify-center items-center">
              <div className="relative w-full h-[450px] md:h-[600px]">
                <Image
                  src="/images/nenthom.png"
                  alt="Scented Candles Noel House"
                  loading="eager"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ================= KHỐI 3: NỀN BE KEM - VÒNG NGUYỆT QUẾ ================= */}
        <div className="relative w-1/4 h-screen flex-shrink-0 bg-[#EFE9DC] text-[#0F2E24] flex items-center px-6 md:px-20 py-32 overflow-hidden z-10">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
            {/* Cột trái: Ảnh Vòng nguyệt quế */}
            <div className="lg:col-span-6 relative flex justify-center items-center">
              <div className="relative w-full h-[450px] md:h-[600px]">
                <Image
                  src="/images/vong.png"
                  alt="Handcrafted Wreath Noel House"
                  loading="eager"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain"
                />
              </div>
            </div>

            {/* Cột phải: Nội dung & Button */}
            <div className="lg:col-span-6 flex flex-col justify-center z-20 items-start">
              <span className="text-xs md:text-sm uppercase tracking-[0.4em] text-[#0F2E24]/60 font-semibold mb-4">
                03 / Nghệ Thuật Thủ Công
              </span>
              <h2 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight text-[#0F2E24] leading-none mb-6">
                handcrafted wreath
              </h2>
              <p className="text-base md:text-lg font-light text-[#0F2E24]/80 max-w-xl leading-relaxed mb-8">
                Biểu tượng của sự may mắn và lời chào đón chân thành gửi đến những vị khách quý. Mỗi chiếc vòng nguyệt quế được kết đan tỉ mỉ từ quả thông khô, lá nguyệt quế và dải lụa nhung đỏ.
              </p>

              <Link
                href="/store?category=wreaths"
                className="group inline-flex items-center gap-3 px-8 py-4 bg-[#0F2E24] text-[#EFE9DC] font-medium tracking-[0.15em] text-sm uppercase rounded-full hover:bg-[#164234] transition-colors shadow-md"
              >
                <span>Vòng Nguyệt Quế</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* ================= KHỐI 4: NỀN XANH THÔNG - NGỰA GỖ ================= */}
        <div className="relative w-1/4 h-screen flex-shrink-0 bg-[#0F2E24] text-[#EFE9DC] flex items-center px-6 md:px-20 py-32 overflow-hidden z-20">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
            {/* Cột trái: Nội dung & Button */}
            <div className="lg:col-span-6 flex flex-col justify-center z-20 items-start">
              <span className="text-xs md:text-sm uppercase tracking-[0.4em] text-[#DFBA73] font-semibold mb-4">
                04 / Hoàn thiện không gian
              </span>
              <h2 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight text-[#EFE9DC] leading-none mb-6">
                the festive touch
              </h2>
              <p className="text-base md:text-lg font-light text-[#DFBA73] max-w-xl leading-relaxed mb-8">
                Mỗi món đồ trang trí là một nét chấm phá hoàn hảo, cùng bạn kiến tạo những kỷ niệm đẹp đẽ bên gia đình trong mùa lễ hội này.
              </p>

              <Link
                href="/store?category=decorations"
                className="group inline-flex items-center gap-3 px-8 py-4 bg-[#DFBA73] text-[#0F2E24] font-medium tracking-[0.15em] text-sm uppercase rounded-full hover:bg-[#c9a65f] transition-colors shadow-md"
              >
                <span>Góc Trang Trí</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">
                  →
                </span>
              </Link>
            </div>

            {/* Cột phải: Ảnh Ngựa gỗ */}
            <div className="lg:col-span-6 relative flex justify-center items-center">
              <div className="relative w-full h-[450px] md:h-[600px]">
                <Image
                  src="/images/nguago.png"
                  alt="Decor Noel House"
                  loading="eager"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}