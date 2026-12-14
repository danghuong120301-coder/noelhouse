import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import {
  PoliciesUnavailable,
  PolicyPage,
  ShippingSummary,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Thông tin giao hàng",
  description: "Mức phí vận chuyển và thời gian giao hàng.",
}

export default async function ShippingPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current, currencyCode } = await getStorePolicies(countryCode)

  return (
    <PolicyPage title="Thông tin giao hàng">
      {current ? (
        <>
          <p>
            Đơn hàng vận chuyển đến khu vực {countryCode.toUpperCase()} áp dụng mức phí
            và thời gian giao hàng dự kiến dưới đây.
          </p>
          <ShippingSummary policies={current} currencyCode={currencyCode} />
          <p className="text-ui-fg-subtle">
            Các phương thức vận chuyển khả dụng và chi phí cuối cùng sẽ được hiển thị chi tiết tại bước thanh toán.
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}