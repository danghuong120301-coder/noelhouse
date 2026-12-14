import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: `Cách ${STORE_NAME} thu thập và sử dụng dữ liệu cá nhân của bạn.`,
}

export default function PrivacyPage() {
  return (
    <PolicyPage title="Chính sách bảo mật">
      <p>
        {STORE_NAME} thu thập các thông tin do bạn cung cấp khi thanh toán như
        họ tên, địa chỉ email và địa chỉ giao hàng để xử lý và hoàn tất đơn hàng.
      </p>
      <p>
        Thông tin thanh toán được xử lý bảo mật bởi đối tác cổng thanh toán và
        không lưu trữ trên hệ thống của cửa hàng. Cookie chỉ được sử dụng để duy
        trì giỏ hàng và phiên đăng nhập của bạn.
      </p>
    </PolicyPage>
  )
}