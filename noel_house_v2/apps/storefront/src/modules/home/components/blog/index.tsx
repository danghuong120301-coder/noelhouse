'use client'

import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { blogPosts, type BlogPost } from '../../../../lib/data/blogPosts'

const BE_VIETNAM_FONT: React.CSSProperties = {
  fontFamily: "var(--font-be-vietnam-pro), 'Be Vietnam Pro', sans-serif",
}

// Dải sóng nhô lên trên (-top) để đè trực tiếp lên mép dưới section Customer, không bóng/viền phụ
function BlogTopWave() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-12 sm:-top-16 md:-top-20 left-0 w-full overflow-hidden leading-none z-20"
    >
      <svg
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        className="w-full h-12 sm:h-16 md:h-20 block"
      >
        <path
          d="M0,56 C200,14 400,98 600,56 C800,14 1000,98 1200,56 C1320,30 1390,42 1440,56 L1440,110 L0,110 Z"
          fill="#E9D4C3"
        />
      </svg>
    </div>
  )
}

export default function Blog() {
  const headerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(true)
  const [activePostId, setActivePostId] = useState<string | null>(null)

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
    WebkitClipPath: isVisible ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
    clipPath: isVisible ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
    transform: isVisible ? 'translateY(0px)' : 'translateY(-18px)',
    opacity: isVisible ? 1 : 0,
    transition:
      'clip-path 1200ms cubic-bezier(0.22, 1, 0.36, 1), -webkit-clip-path 1200ms cubic-bezier(0.22, 1, 0.36, 1), transform 1200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 700ms ease-out',
  }

  return (
    <section
      className="relative z-20 -mt-6 md:-mt-10 w-full bg-[#E9D4C3] text-[#372713] pt-16 md:pt-20 pb-28 px-6 md:px-16 overflow-x-clip"
      style={{
        ...BE_VIETNAM_FONT,
      }}
    >
      {/* Đường gợn sóng nhô lên đè trực tiếp vào mép dưới section Customer */}
      <BlogTopWave />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Phần Tiêu đề Section */}
        <div
          ref={headerRef}
          className="text-center max-w-4xl mx-auto mb-20"
          style={wipeStyle}
        >
          <h2
            className="text-4xl md:text-6xl font-bold tracking-tight text-[#372713] leading-tight mb-4"
            style={{
              fontFamily:
                "var(--font-be-vietnam-pro), 'Be Vietnam Pro', sans-serif",
            }}
          >
            Bài viết
          </h2>
          <p className="text-sm md:text-base font-normal text-[#372713]/85 leading-relaxed md:whitespace-nowrap">
            Gợi ý trang trí, mẹo chăm sóc không gian và câu chuyện mùa lễ hội cùng Noel House.
          </p>
        </div>

        {/* Lưới hiển thị bài viết blog (3 cột) - giữ chiều cao cố định để không đẩy nút bên dưới */}
        <div className="relative z-20 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {blogPosts.map((post: BlogPost) => {
            const isExpanded = activePostId === post.id
            const postHref = `/blog#${post.slug}`

            return (
              <article
                key={post.id}
                onMouseLeave={() => {
                  if (activePostId === post.id) setActivePostId(null)
                }}
                className="relative"
              >
                {/* Khung giữ chỗ cố định chiều cao card trong grid */}
                <div className="h-80 md:h-92 w-full">
                  <Link
                    href={postHref}
                    className="group/img relative block w-full h-72 md:h-80 rounded-none overflow-hidden border border-[#372713]/25 shadow-[0_10px_24px_rgba(55,39,19,0.14)]"
                  >
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover group-hover/img:scale-105 transition-transform duration-700 ease-out"
                    />
                  </Link>
                </div>

                {/* Khung trơn màu kem sáng nổi (absolute) đè lên ảnh và xổ xuống tự do không đẩy nút */}
                <div
                  onClick={() =>
                    setActivePostId((prev) => (prev === post.id ? null : post.id))
                  }
                  className={`group/title absolute z-30 inset-x-4 md:inset-x-5 top-60 md:top-68 rounded-none bg-[#FAF3EB] text-[#372713] p-5 md:p-6 shadow-[0_14px_32px_rgba(55,39,19,0.22)] border border-[#372713]/15 transition-all duration-500 ease-out cursor-pointer ${
                    isExpanded ? '-translate-y-1' : 'hover:-translate-y-1'
                  }`}
                >
                  {/* Nhãn danh mục & ngày đăng */}
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-[#372713]/70 font-medium mb-2.5">
                    <span className="px-2.5 py-0.5 rounded-none bg-[#372713]/10 text-[#372713] font-semibold">
                      {post.category}
                    </span>
                    <span>{post.date}</span>
                  </div>

                  {/* Tiêu đề bài viết */}
                  <h3
                    className={`text-lg md:text-xl font-bold transition-colors duration-300 leading-snug ${
                      isExpanded
                        ? 'text-[#800020]'
                        : 'text-[#372713] group-hover/title:text-[#800020]'
                    }`}
                    style={BE_VIETNAM_FONT}
                  >
                    <Link
                      href={postHref}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {post.title}
                    </Link>
                  </h3>

                  {/* Vài dòng mô tả xổ xuống mà không đẩy layout bên dưới */}
                  <div
                    className={`grid transition-all duration-500 ease-out ${
                      isExpanded
                        ? 'grid-rows-[1fr]'
                        : 'grid-rows-[0fr] group-hover/title:grid-rows-[1fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`pt-3 text-sm text-[#372713]/85 leading-relaxed transition-opacity duration-500 delay-75 line-clamp-3 ${
                          isExpanded
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/title:opacity-100'
                        }`}
                      >
                        {post.excerpt}
                      </p>

                      <div
                        className={`pt-3 mt-3 border-t border-[#372713]/15 flex items-center justify-between transition-opacity duration-500 delay-100 ${
                          isExpanded
                            ? 'opacity-100'
                            : 'opacity-0 group-hover/title:opacity-100'
                        }`}
                      >
                        <span className="text-xs text-[#372713]/65">
                          {post.readTime}
                        </span>
                        <Link
                          href={postHref}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs uppercase tracking-widest font-semibold text-[#800020] hover:underline inline-flex items-center gap-1.5"
                        >
                          Đọc tiếp
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {/* Lời kêu gọi / Nút xem tất cả bài viết - z-10 để phần xổ z-30 có thể đè qua mà không bị đẩy */}
        <div className="relative z-10 text-center mt-16">
          <Link
            href="/blog"
            className="inline-block text-xs md:text-sm uppercase tracking-[0.25em] text-[#372713] font-semibold px-8 py-3.5 rounded-md border border-[#372713]/45 hover:border-[#372713] bg-[#FAF3EB]/65 hover:bg-[#372713] hover:text-[#FAF3EB] shadow-[0_6px_18px_rgba(55,39,19,0.12)] transition-all duration-300"
          >
            Khám phá tất cả bài viết
          </Link>
        </div>
      </div>
    </section>
  )
}