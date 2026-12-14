import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Điều khoản dịch vụ",
  description: `Các điều khoản áp dụng khi mua hàng tại ${STORE_NAME}.`,
}

export default function TermsPage() {
  return (
    <PolicyPage title="Điều khoản dịch vụ">
      <p>
        Bằng việc đặt hàng tại {STORE_NAME}, bạn đồng ý với các điều khoản này.
        Giá cả, tình trạng còn hàng của sản phẩm và các tùy chọn giao hàng được
        hiển thị trên trang sản phẩm cũng như tại bước thanh toán, và có thể
        thay đổi mà không cần báo trước.
      </p>
      <p>
        Đơn hàng sẽ được xác nhận qua email ngay sau khi hệ thống nhận được
        thanh toán. Việc đổi trả và hoàn tiền sẽ được xử lý theo đúng quy định
        trong chính sách đổi trả của chúng tôi.
      </p>
    </PolicyPage>
  )
}