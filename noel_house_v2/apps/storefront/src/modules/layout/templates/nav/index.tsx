import { Suspense } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"

/**
- Header dạng "pill" nổi, dùng chung cho mọi trang:
- - Nền xanh thông `#0F2E24/90` + backdrop blur, KHÔNG CÓ VIỀN (`border-0`).
- - Màu chữ & icon: Mặc định TRẮNG, khi HOVER chuyển VÀNG `#FFD166`.
 */
export default async function Nav() {
  return (
    <nav className="absolute top-4 sm:top-6 left-0 w-full z-50 px-4 sm:px-8">
      <div className="relative w-full max-w-[95%] 2xl:max-w-[1600px] h-14 sm:h-16 flex items-center justify-between rounded-[25px] border-0 bg-[#0F2E24]/90 px-4 sm:px-6 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all mx-auto">

        {/* 1. KHỐI BÊN TRÁI: Logo Noel House */}
        <div className="flex items-center z-10 min-w-[200px] sm:min-w-[240px]">
          <LocalizedClientLink
            href="/"
            className="flex items-center gap-3 group hover:scale-105 transition-transform duration-200"
            data-testid="nav-store-link"
          >
            <div className="flex flex-col leading-none select-none">
              <span
                className="font-black text-2xl sm:text-3xl 2xl:text-4xl text-[#FFD166] tracking-wider uppercase drop-shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] [-webkit-text-stroke:1.8px_black]"
                style={{ fontFamily: "'Titan One', 'Fredoka', cursive, sans-serif" }}
              >
                NOELHOUSE
              </span>
            </div>
          </LocalizedClientLink>
        </div>

        {/* 2. KHỐI Ở GIỮA: Menu Danh Mục */}
        <div className="hidden lg:flex items-center justify-center z-10">
          <ul className="flex items-center gap-x-3.5 xl:gap-x-5 text-[11px] xl:text-xs font-semibold tracking-[0.09em] xl:tracking-[0.13em] uppercase whitespace-nowrap">
            <li>
              <LocalizedClientLink
                href="/"
                className="relative whitespace-nowrap text-white hover:text-[#FFD166] transition-colors duration-200 py-1 group"
              >
                Trang Chủ
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FFD166] transition-all duration-200 group-hover:w-full"></span>
              </LocalizedClientLink>
            </li>
            <li>
              <LocalizedClientLink
                href="/store"
                className="relative whitespace-nowrap text-white hover:text-[#FFD166] transition-colors duration-200 py-1 group"
              >
                Sản Phẩm
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FFD166] transition-all duration-200 group-hover:w-full"></span>
              </LocalizedClientLink>
            </li>


            <li>
              <LocalizedClientLink
                href="/contact"
                className="relative whitespace-nowrap text-white hover:text-[#FFD166] transition-colors duration-200 py-1 group"
              >
                Liên Hệ
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FFD166] transition-all duration-200 group-hover:w-full"></span>
              </LocalizedClientLink>
            </li>
            <li>
              <LocalizedClientLink
                href="/about-us"
                className="relative whitespace-nowrap text-white hover:text-[#FFD166] transition-colors duration-200 py-1 group"
              >
                Về chúng tôi
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FFD166] transition-all duration-200 group-hover:w-full"></span>
              </LocalizedClientLink>
            </li>
          </ul>
        </div>

        {/* 3. KHỐI BÊN PHẢI: Tìm kiếm, Tài khoản, Giỏ hàng */}
        <div className="flex items-center justify-end gap-x-4 sm:gap-x-6 z-10">

  
          {/* Icon Tìm kiếm */}
          <div className="flex items-center text-white hover:text-[#FFD166] transition-colors duration-200 cursor-pointer hover:scale-110 transform duration-150 [&_svg]:w-5 [&_svg]:h-5 sm:[&_svg]:w-6 sm:[&_svg]:h-6 [&_button]:text-white [&_button]:hover:text-[#FFD166]">
            <Search />
          </div>

          {/* Icon Tài khoản */}
          <div className="flex items-center">
            <LocalizedClientLink
              className="text-white hover:text-[#FFD166] transition-colors duration-200 flex items-center justify-center hover:scale-110 transform duration-150"
              href="/account"
              data-testid="nav-account-link"
              title="Tài khoản"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2.2"
                stroke="currentColor"
                className="w-5 h-5 sm:w-6 sm:h-6"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </LocalizedClientLink>
          </div>

          {/* Icon Giỏ hàng */}
          <div className="flex items-center text-white hover:text-[#FFD166] transition-colors duration-200 [&_svg]:w-5 [&_svg]:h-5 sm:[&_svg]:w-6 sm:[&_svg]:h-6">
            <Suspense
              fallback={
                <div className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse bg-white/20 rounded-full" />
              }
            >
              <CartButton />
            </Suspense>
          </div>

        </div>
      </div>
    </nav>
  )
}