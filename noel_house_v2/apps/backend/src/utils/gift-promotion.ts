export interface BackendGiftTier {
  id: string
  minAmount: number
  name: string
  variantId: string // Lấy từ Admin -> Products -> Variant của món quà
}

export const BACKEND_GIFT_TIERS: BackendGiftTier[] = [
  {
    id: "gift-mini-pine-15cm",
    minAmount: 2_000_000,
    name: "1 Thông mini để bàn 15cm (Hàng tặng không bán)",
    variantId: "variant_xxx_thong_mini",
  },
  {
    id: "gift-handmade-card",
    minAmount: 1_000_000,
    name: "1 Thiệp viết tay độc quyền (Hàng tặng không bán)",
    variantId: "variant_xxx_thiep_tay",
  },
  {
    id: "gift-xmas-cookies",
    minAmount: 500_000,
    name: "1 Set bánh quy Giáng sinh (Hàng tặng không bán)",
    variantId: "variant_01M9874E8M5DDRWHG345W5YNKA",
  },
]

export function resolveOrderGiftTier(params: {
  total?: unknown
  shippingTotal?: unknown
}) {
  const total = Number(params.total ?? 0)
  const shippingTotal = Number(params.shippingTotal ?? 0)
  const eligibleAmount = Math.max(0, total - shippingTotal)

  const matchedTier =
    BACKEND_GIFT_TIERS.find((tier) => eligibleAmount >= tier.minAmount) ?? null

  return {
    eligibleAmount,
    matchedTier,
  }
}