'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  blogPosts,
  type BlogPost,
  type BlogSection,
} from '../../../../lib/data/blogPosts'

const BE_VIETNAM_FONT: React.CSSProperties = {
  fontFamily: "var(--font-be-vietnam-pro), 'Be Vietnam Pro', sans-serif",
}

export default function BlogPage() {
  const params = useParams<{ countryCode?: string }>()
  const homeHref = params?.countryCode ? `/${params.countryCode}` : '/'

  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả')
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null)

  const categories: string[] = [
    'Tất cả',
    ...Array.from(new Set(blogPosts.map((p: BlogPost) => p.category))),
  ]

  const filteredPosts: BlogPost[] =
    selectedCategory === 'Tất cả'
      ? blogPosts
      : blogPosts.filter((post: BlogPost) => post.category === selectedCategory)

  return (
    <main
      className="w-full bg-[#FAF3EB] text-[#372713]"
      style={BE_VIETNAM_FONT}
    >
      {/* Banner tiêu đề & bộ lọc tràn ngang */}
      <header className="w-full bg-[#E9D4C3] border-b border-[#372713]/15">
        <div className="w-full px-6 md:px-12 lg:px-16 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-[#372713]/80 hover:text-[#800020] transition-colors mb-4"
            >
              <span>←</span>
              <span>Quay lại trang chủ</span>
            </Link>

            <h1 className="text-xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#372713] leading-[1.12]">
              Góc chia sẻ mùa lễ hội cùng NoelHouse
            </h1>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[#372713]/20 lg:pl-8 space-y-5">
            <p className="text-sm md:text-base text-[#372713]/85 leading-relaxed">
              Bí quyết giữ cây thông tươi lâu, chọn tầng hương nến ấm cúng và xu hướng trang trí tinh giản cho không gian sống của bạn.
            </p>

            {/* Bộ lọc danh mục */}
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((category: string) => {
                const isActive = selectedCategory === category
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold border transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#372713] text-[#FAF3EB] border-[#372713]'
                        : 'bg-[#FAF3EB] text-[#372713] border-[#372713]/25 hover:border-[#372713]'
                    }`}
                  >
                    {category}
                  </button>
                )
              })}
            </div>

            {/* Mục lục chuyển nhanh */}
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
              {filteredPosts.map((post: BlogPost, idx: number) => (
                <a
                  key={post.id}
                  href={`#${post.slug}`}
                  className="text-xs font-semibold text-[#372713] hover:text-[#800020] underline underline-offset-4 transition-colors"
                >
                  {`0${idx + 1}. ${post.category}`}
                </a>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Danh sách bài viết chia 2 cột tràn rộng */}
      <section className="w-full divide-y divide-[#372713]/15">
        {filteredPosts.map((post: BlogPost, index: number) => {
          const isImageLeft = index % 2 === 1
          const isDetailOpen = expandedPostId === post.id

          return (
            <article
              key={post.id}
              id={post.slug}
              className="scroll-mt-24 w-full grid grid-cols-1 lg:grid-cols-12 min-h-[520px] lg:min-h-[600px]"
            >
              {/* Cột nội dung */}
              <div
                className={`lg:col-span-6 flex flex-col justify-between px-6 sm:px-10 lg:px-16 py-12 lg:py-16 bg-[#FAF3EB] ${
                  isImageLeft ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-wider text-[#372713]/70 font-medium mb-5">
                    <span className="px-3 py-1 bg-[#E9D4C3] text-[#372713] font-semibold">
                      {post.category}
                    </span>
                    <span>{post.date}</span>
                    <span>•</span>
                    <span>{post.readTime}</span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#372713] leading-[1.18] mb-5">
                    {post.title}
                  </h2>

                  <p className="text-base md:text-lg text-[#372713]/85 leading-relaxed max-w-xl">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-[#372713]/15">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs uppercase tracking-widest text-[#372713]/65 font-medium">
                      {post.author}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedPostId((prev) =>
                          prev === post.id ? null : post.id
                        )
                      }
                      className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold px-5 py-2.5 border border-[#372713] text-[#372713] hover:bg-[#372713] hover:text-[#FAF3EB] transition-colors cursor-pointer"
                    >
                      <span>
                        {isDetailOpen ? 'Thu gọn bài viết' : 'Đọc đầy đủ bài viết'}
                      </span>
                      <span>{isDetailOpen ? '↑' : '↓'}</span>
                    </button>
                  </div>

                  {isDetailOpen && (
                    <div className="mt-8 space-y-6 text-[#372713]/90 border-t border-dashed border-[#372713]/20 pt-6">
                      {post.sections.map((sec: BlogSection, sIdx: number) => (
                        <div key={sIdx} className="space-y-2.5">
                          <h3 className="text-lg font-bold text-[#372713]">
                            {sec.heading}
                          </h3>
                          {sec.paragraphs.map((para: string, pIdx: number) => (
                            <p
                              key={pIdx}
                              className="text-sm md:text-[15px] leading-7"
                            >
                              {para}
                            </p>
                          ))}

                          {sec.tips && sec.tips.length > 0 && (
                            <ul className="mt-3 bg-[#E9D4C3]/45 border-l-2 border-[#800020] p-4 space-y-2 text-sm">
                              {sec.tips.map((tip: string, tIdx: number) => (
                                <li
                                  key={tIdx}
                                  className="flex items-start gap-2"
                                >
                                  <span className="text-[#800020] font-bold">
                                    •
                                  </span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Cột hình ảnh lớn */}
              <div
                className={`lg:col-span-6 relative min-h-[340px] sm:min-h-[420px] lg:min-h-full bg-[#E9D4C3]/40 overflow-hidden ${
                  isImageLeft ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}