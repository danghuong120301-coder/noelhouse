import { HttpTypes } from "@medusajs/types"

export type CategoryDiscountTier = {
  percent: number
  slugs: string[]
}

// Chỉnh lại slug nếu trên store của bạn đặt tên khác
export const DECEMBER_CATEGORY_TIERS: CategoryDiscountTier[] = [
  {
    percent: 70,
    slugs: ["vong-nguyet-que", "vong-nguyet-que-giang-sinh"],
  },
  {
    percent: 50,
    slugs: ["goc-trang-tri", "gift-box", "giftbox"],
  },
  {
    percent: 30,
    slugs: ["thong-tuoi", "nen-thom"],
  },
]

export function isDecemberSaleActive(date = new Date()): boolean {
  // Tháng 12 trong JavaScript là index 11
  return date.getMonth() === 11
}

export function getCategoryDiscountPercent(
  categories?:
    | Pick<HttpTypes.StoreProductCategory, "handle" | "name">[]
    | null,
  date = new Date()
): number | null {
  if (!isDecemberSaleActive(date)) {
    return null
  }

  if (!Array.isArray(categories) || categories.length === 0) {
    return null
  }

  const normalizedHandles = categories
    .map((c) => (c?.handle || "").trim().toLowerCase())
    .filter(Boolean)

  for (const tier of DECEMBER_CATEGORY_TIERS) {
    const matched = tier.slugs.some((slug) =>
      normalizedHandles.includes(slug.toLowerCase())
    )
    if (matched) {
      return tier.percent
    }
  }

  return null
}

export function computeSaleAmount(
  originalAmount: number,
  discountPercent: number
): number {
  if (typeof originalAmount !== "number" || Number.isNaN(originalAmount)) {
    return originalAmount
  }
  const factor = Math.max(0, 1 - discountPercent / 100)
  return Math.round(originalAmount * factor)
}