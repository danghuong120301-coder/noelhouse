import { Heading } from "@modules/common/components/ui"

import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import { HttpTypes } from "@medusajs/types"
import GiftPromotionBox from "@modules/cart/components/gift-promotion-box"

const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  return (
    <div className="sticky top-0 flex flex-col-reverse small:flex-col gap-y-8 py-8 small:py-0">
      <div className="w-full flex flex-col">
        <Divider className="my-6 small:hidden" />
        <Heading
          level="h2"
          className="flex flex-row text-3xl-regular items-baseline"
        >
          Giỏ hàng
        </Heading>
        <Divider className="my-6" />

        {/* Danh sách sản phẩm nằm ngay dưới chữ Giỏ hàng */}
        <ItemsPreviewTemplate cart={cart} />

        <Divider className="my-6" />

        {/* Khung tạm tính, giảm giá, tổng cộng và quà tặng kèm */}
        <CartTotals totals={cart} />
        <GiftPromotionBox cart={cart} variant="checkout" />

        <div className="my-6">
          <DiscountCode cart={cart} />
        </div>
      </div>
    </div>
  )
}

export default CheckoutSummary