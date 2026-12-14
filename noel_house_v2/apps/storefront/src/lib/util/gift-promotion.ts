import { HttpTypes } from "@medusajs/types"

export interface GiftTier {
  id: string
  minAmount: number
  name: string
  image: string
  description: string
}

export const GIFT_TIERS: GiftTier[] = [
  {
    id: "gift-mini-pine-15cm",
    minAmount: 2_000_000,
    name: "1 Thông mini để bàn 15cm",
    image: "/images/qua-tang-3.jpg",
    description: "Quà tặng cho hóa đơn từ 2.000.000đ",
  },
  {
    id: "gift-handmade-card",
    minAmount: 1_000_000,
    name: "1 Thiệp viết tay độc quyền",
    image: "/images/qua-tang-2.jpg",
    description: "Quà tặng cho hóa đơn từ 1.000.000đ",
  },
  {
    id: "gift-xmas-cookies",
    minAmount: 500_000,
    name: "1 Set bánh quy Giáng sinh",
    image: "/images/qua-tang-1.jpg",
    description: "Quà tặng cho hóa đơn từ 500.000đ",
  },
]

type OrderOrCartTotals = {
  total?: number | null
  shipping_total?: number | null
}

export function calculateCartGift(source?: OrderOrCartTotals | null) {
  const totalAmount = Number(source?.total ?? 0)
  const shippingTotal = Number(source?.shipping_total ?? 0)

  // Tiền hàng thực tế sau khuyến mãi & voucher (không tính phí ship)
  const eligibleAmount = Math.max(0, totalAmount - shippingTotal)

  const currentGift =
    GIFT_TIERS.find((tier) => eligibleAmount >= tier.minAmount) ?? null

  const ascendingTiers = [...GIFT_TIERS].reverse()
  const nextTier =
    ascendingTiers.find((tier) => eligibleAmount < tier.minAmount) ?? null

  const amountToNextTier = nextTier
    ? Math.max(0, nextTier.minAmount - eligibleAmount)
    : 0

  return {
    eligibleAmount,
    currentGift,
    nextTier,
    amountToNextTier,
  }
}