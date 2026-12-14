import { Metadata } from "next"

import InteractiveLink from "@modules/common/components/interactive-link"

export const metadata: Metadata = {
  title: "404 - Không tìm thấy trang",
  description: "Đã xảy ra lỗi hoặc trang không tồn tại",
}

export default function NotFound() {
  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100vh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">Không tìm thấy trang</h1>
      <p className="text-small-regular text-ui-fg-base">
        Trang bạn đang truy cập không tồn tại hoặc đã được chuyển dời.
      </p>
      <InteractiveLink href="/">Về trang chủ</InteractiveLink>
    </div>
  )
}