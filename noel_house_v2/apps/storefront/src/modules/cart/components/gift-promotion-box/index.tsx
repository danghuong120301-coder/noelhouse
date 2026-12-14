"use client"

import { calculateCartGift } from "@lib/util/gift-promotion"
import { HttpTypes } from "@medusajs/types"

type GiftSourceTotals = {
  total?: number | null
  shipping_total?: number | null
}

type GiftPromotionBoxProps = {
  cart?: GiftSourceTotals | null
  variant?: "drawer" | "cart" | "checkout"
}

const formatVND = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount)

export default function GiftPromotionBox({
  cart,
  variant = "drawer",
}: GiftPromotionBoxProps) {
  const { currentGift, nextTier, amountToNextTier } = calculateCartGift(cart)
  const showProgress = variant === "drawer" || variant === "cart"
  const isCompact = variant === "drawer"

  return (
    <div className={isCompact ? "my-1.5" : "my-4"}>
      {showProgress && nextTier && (
        <p
          className={`text-[#0F2E24] ${
            isCompact ? "mb-2 text-xs leading-snug" : "mb-2.5 text-sm"
          }`}
        >
          Mua thêm{" "}
          <span className="font-bold text-[#991B1B]">
            {formatVND(amountToNextTier)}
          </span>{" "}
          (sau giảm giá) để nhận{" "}
          <span className="font-semibold">{nextTier.name}</span>!
        </p>
      )}

      {showProgress && currentGift && (
        <p
          className={`font-medium text-[#0F2E24] ${
            isCompact ? "mb-2 text-xs leading-snug" : "mb-2.5 text-sm"
          }`}
        >
          Chúc mừng! Đơn hàng của bạn đã đạt giá trị để nhận được{" "}
          <span className="font-semibold">{currentGift.name}</span>!
        </p>
      )}

      {currentGift ? (
        <div
          className={`flex items-center justify-between gap-2.5 rounded-xl border border-[#111111]/15 bg-[#F3EADB] ${
            isCompact ? "p-2.5" : "p-3.5"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={currentGift.image}
              alt={currentGift.name}
              className={`shrink-0 rounded-lg bg-[#EFE9DC] object-cover ${
                isCompact ? "h-11 w-11" : "h-12 w-12"
              }`}
            />
            <div className="min-w-0">
              <span className="inline-block rounded bg-[#0F2E24] px-2 py-0.5 text-[10px] font-semibold tracking-wide !text-[#EFE9DC]">
                QUÀ TẶNG KÈM
              </span>
              <p
                className={`mt-1 font-semibold text-[#0F2E24] ${
                  isCompact ? "text-xs leading-snug" : "text-sm"
                }`}
              >
                {currentGift.name}{" "}
                <span className="font-normal text-[#5b554b]">
                  (Hàng tặng không bán)
                </span>
              </p>
              {!isCompact && (
                <p className="mt-0.5 text-xs text-[#5b554b]">
                  {currentGift.description}
                </p>
              )}
            </div>
          </div>

          <span className="shrink-0 text-xs font-bold text-[#0F2E24]">
            0đ
          </span>
        </div>
      ) : (
        showProgress && (
          <div className="rounded-xl border border-[#111111]/15 bg-[#F3EADB] px-3 py-2.5">
            <p className="text-xs text-[#5b554b]">
              Hóa đơn từ 500.000đ (sau giảm giá) được tặng quà, không cộng dồn.
            </p>
          </div>
        )
      )}
    </div>
  )
}