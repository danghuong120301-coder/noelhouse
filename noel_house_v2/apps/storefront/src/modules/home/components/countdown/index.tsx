'use client'

import React, { useState, useEffect } from 'react'
import LocalizedClientLink from '@modules/common/components/localized-client-link'

export default function CountdownBanner() {
  // Đặt thời gian đích cho sự kiện Sale Noel (ngày 24 tháng 12)
  const targetDate = new Date('2026-12-24T00:00:00').getTime()

  const [timeLeft, setTimeLeft] = useState({
    days: '03',
    hours: '12',
    minutes: '54',
    seconds: '36',
  })

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime()
      const difference = targetDate - now

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24))
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((difference % (1000 * 60)) / 1000)

        setTimeLeft({
          days: String(days).padStart(2, '0'),
          hours: String(hours).padStart(2, '0'),
          minutes: String(minutes).padStart(2, '0'),
          seconds: String(seconds).padStart(2, '0'),
        })
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [targetDate])

  return (
    <section className="relative w-full bg-[#680209] text-[#DFBA73] py-28 px-6 md:px-16 font-sans overflow-hidden">
      <div className="max-w-5xl mx-auto text-center flex flex-col items-center justify-center">
        
        {/* Tiêu đề nhỏ phía trên */}
        <p className="text-sm md:text-base uppercase tracking-[0.35em] text-[#DFBA73]/80 font-light mb-8">
          The event is starting in
        </p>

        {/* Cụm hiển thị đồng hồ đếm ngược */}
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 text-6xl md:text-8xl lg:text-9xl font-serif font-bold tracking-tight text-[#DFBA73] mb-16 select-none">
          
          {/* Days */}
          <div className="flex flex-col items-center">
            <span>{timeLeft.days}</span>
            <span className="text-xs md:text-sm uppercase tracking-[0.3em] font-sans font-light text-[#DFBA73]/70 mt-2">
              days
            </span>
          </div>

          <span className="text-[#DFBA73]/60 -translate-y-4 md:-translate-y-6">:</span>

          {/* Hours */}
          <div className="flex flex-col items-center">
            <span>{timeLeft.hours}</span>
            <span className="text-xs md:text-sm uppercase tracking-[0.3em] font-sans font-light text-[#DFBA73]/70 mt-2">
              hours
            </span>
          </div>

          <span className="text-[#DFBA73]/60 -translate-y-4 md:-translate-y-6">:</span>

          {/* Minutes */}
          <div className="flex flex-col items-center">
            <span>{timeLeft.minutes}</span>
            <span className="text-xs md:text-sm uppercase tracking-[0.3em] font-sans font-light text-[#DFBA73]/70 mt-2">
              minutes
            </span>
          </div>

          <span className="text-[#DFBA73]/60 -translate-y-4 md:-translate-y-6">:</span>

          {/* Seconds */}
          <div className="flex flex-col items-center">
            <span>{timeLeft.seconds}</span>
            <span className="text-xs md:text-sm uppercase tracking-[0.3em] font-sans font-light text-[#DFBA73]/70 mt-2">
              seconds
            </span>
          </div>

        </div>

        {/* Nút Register Now điều hướng đến trang Đăng ký/Tài khoản theo cấu hình Medusa */}
        <LocalizedClientLink 
          href="/account"
          className="group inline-flex items-center gap-4 text-lg md:text-xl font-serif tracking-[0.2em] uppercase text-[#DFBA73] pb-2 border-b-2 border-[#DFBA73] hover:text-white hover:border-white transition-all duration-300"
        >
          <span>Register Now</span>
          <span className="transition-transform duration-300 group-hover:translate-x-2">→</span>
        </LocalizedClientLink>

      </div>

              {/* Dải Băng Chuyền Chữ Marquee phía dưới (Nền #F1DEC4, viền đen đậm, ngăn cách bằng dấu |) */}
  <div className="absolute bottom-0 left-0 w-full bg-[#DFBA73] border-t-4 border-b-4 border-black py-3 overflow-hidden whitespace-nowrap flex font-black text-black text-sm sm:text-base tracking-wider z-30">
  <div className="animate-marquee flex gap-8 items-center" style={{ fontFamily: "'Comfortaa', cursive" }}>
    <span>NOELHOUSE - TRANG TRÍ GIÁNG SINH CAO CẤP</span>
    <span className="text-black/50 font-bold px-2">|</span>
    <span>PROMOTION UP TO 70%</span>
    <span className="text-black/50 font-bold px-2">|</span>
    <span>QUÀ TẶNG KÈM HẤP DẪN</span>
    <span className="text-black/50 font-bold px-2">|</span>
    <span>VOUCHER 100K KHI ĐĂNG KÝ</span>
    <span className="text-black/50 font-bold px-2">|</span>
    {/* Nhân bản để chạy vòng lặp marquee mượt mà không bị hụt */}
    <span>NOELHOUSE - TRANG TRÍ GIÁNG SINH CAO CẤP</span>
    <span className="text-black/50 font-bold px-2">|</span>
    <span>PROMOTION UP TO 70%</span>
    <span className="text-black/50 font-bold px-2">|</span>
    <span>QUÀ TẶNG KÈM HẤP DẪN</span>
    <span className="text-black/50 font-bold px-2">|</span>
    <span>VOUCHER 100K KHI ĐĂNG KÝ</span>
    <span className="text-black/50 font-bold px-2">|</span>
  </div>
</div>
    </section>
  )
}