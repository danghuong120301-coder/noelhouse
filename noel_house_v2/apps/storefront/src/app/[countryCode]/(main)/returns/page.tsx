import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import { PoliciesUnavailable, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Chính sách đổi trả",
  description: "Hướng dẫn đổi trả sản phẩm và hoàn tiền.",
}

export default async function ReturnsPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current } = await getStorePolicies(countryCode)

  return (
    <PolicyPage title="Chính sách đổi trả">
      {current ? (
        <>
          <p>
            Bạn có thể yêu cầu đổi trả sản phẩm trong vòng {current.returnWindowDays} ngày
            kể từ khi nhận hàng. Sản phẩm được gửi trả qua đường bưu điện hoặc dịch vụ chuyển phát.
          </p>
          <p>
            {current.freeReturns
              ? "Chi phí vận chuyển khi đổi trả là hoàn toàn miễn phí."
              : "Chi phí vận chuyển khi đổi trả sẽ do khách hàng chi trả."}
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}