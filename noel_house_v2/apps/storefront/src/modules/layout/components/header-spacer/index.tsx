"use client"

import { usePathname } from "next/navigation"

export default function HeaderSpacer() {
  const pathname = usePathname() ?? ""

  // Chuẩn hóa regex: Kiểm tra xem có phải trang chủ không 
  // Khớp với cả "/" và "/vn", "/en", "/vn/"
  const segments = pathname.split("/").filter(Boolean)
  const isHome = segments.length === 0 || (segments.length === 1 && segments[0].length === 2)

  if (isHome) {
    return null
  }

  return <div aria-hidden className="h-20 sm:h-24" />
}