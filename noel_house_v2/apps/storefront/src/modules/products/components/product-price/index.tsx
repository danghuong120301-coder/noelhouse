import { clx } from "@modules/common/components/ui"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import {
  computeSaleAmount,
  getCategoryDiscountPercent,
} from "@lib/util/category-sale"
import { HttpTypes } from "@medusajs/types"

const CAMPAIGN_BADGE_LABEL = "Holiday Season Sale"

export default function ProductPrice({
  product,
  variant,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
}) {
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = variant ? variantPrice : cheapestPrice

  if (!selectedPrice) {
    return <div className="block w-32 h-9 bg-gray-100 animate-pulse" />
  }

  console.log("PDP product.categories:", product.categories)

  const discountPercent = getCategoryDiscountPercent(product.categories)
  const rawPriceNumber =
    typeof selectedPrice.calculated_price_number === "number"
      ? selectedPrice.calculated_price_number
      : typeof selectedPrice.original_price_number === "number"
      ? selectedPrice.original_price_number
      : null

  const hasCategorySale =
    Boolean(discountPercent && discountPercent > 0) &&
    typeof rawPriceNumber === "number" &&
    rawPriceNumber > 0

  const saleRawAmount = hasCategorySale
    ? computeSaleAmount(rawPriceNumber, discountPercent!)
    : null

  const currencyCode =
    (product as { currency_code?: string }).currency_code ||
    selectedPrice.currency_code ||
    "vnd"

  const saleFormatted =
    hasCategorySale && saleRawAmount !== null
      ? convertToLocale({
          amount: saleRawAmount,
          currency_code: currencyCode,
        })
      : null

  if (hasCategorySale && saleFormatted && saleRawAmount !== null) {
    const originalDisplay =
      selectedPrice.calculated_price || selectedPrice.original_price

    return (
      <div className="flex flex-col gap-2.5 text-ui-fg-base">
        {/* Ribbon badge gọn sạch, tách dòng trên rõ ràng, bỏ các ô vuông thừa */}
        <div className="relative inline-flex w-fit flex-col select-none drop-shadow-[0_3px_8px_rgba(0,0,0,0.14)]">
          {/* Dải trên: tách nhẹ khỏi dải dưới để không bị đè mất chữ */}
          <div className="relative z-10 ml-7 mb-0.5 inline-flex items-center gap-1.5 rounded-t-xs bg-[#0F5C8E] pl-3.5 pr-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white whitespace-nowrap">
            <span className="font-extrabold italic tracking-[0.14em]">
              FLASH
            </span>
            <span className="text-white/50" aria-hidden="true">
              •
            </span>
            <span className="text-white/95">{CAMPAIGN_BADGE_LABEL}</span>
          </div>

          {/* Dải dưới màu đỏ: SALE + -% */}
          <div className="relative z-20 inline-flex items-center rounded-xs bg-gradient-to-r from-[#B81424] via-[#D91E2A] to-[#B81424] pl-9 pr-3.5 py-1.5 text-white whitespace-nowrap">
            {/* Tia sét vàng bên trái */}
            <svg
              viewBox="0 0 28 40"
              className="absolute -left-3.5 -top-3.5 h-9 w-6 z-30 drop-shadow-[1px_2px_2px_rgba(0,0,0,0.3)]"
              aria-hidden="true"
            >
              <polygon
                points="13,0 26,0 16,15 25,15 6,40 11,21 2,21"
                fill="#FFD400"
              />
            </svg>

            <span className="text-sm sm:text-[15px] font-black italic uppercase tracking-wider leading-none">
              SALE
            </span>

            <span className="ml-2 rounded-xs bg-[#FFD400] px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-[#4A0810]">
              -{discountPercent}%
            </span>
          </div>
        </div>

        {/* Giá giảm bên cạnh giá gốc gạch ngang nhẹ */}
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span
            className="text-2xl font-semibold text-[#8B1528]"
            data-testid="product-price"
            data-value={saleRawAmount}
          >
            {!variant ? `Từ ${saleFormatted}` : saleFormatted}
          </span>
          <span
            className="text-sm font-normal text-neutral-400 line-through decoration-neutral-400/80"
            data-testid="original-product-price"
            data-value={rawPriceNumber}
          >
            {originalDisplay}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col text-ui-fg-base">
      <span
        className={clx("text-xl-semi", {
          "text-ui-fg-interactive": selectedPrice.price_type === "sale",
        })}
      >
        {!variant && "From "}
        <span
          data-testid="product-price"
          data-value={selectedPrice.calculated_price_number}
        >
          {selectedPrice.calculated_price}
        </span>
      </span>
      {selectedPrice.price_type === "sale" && (
        <>
          <p>
            <span className="text-ui-fg-subtle">Original: </span>
            <span
              className="line-through"
              data-testid="original-product-price"
              data-value={selectedPrice.original_price_number}
            >
              {selectedPrice.original_price}
            </span>
          </p>
          <span className="text-ui-fg-interactive">
            -{selectedPrice.percentage_diff}%
          </span>
        </>
      )}
    </div>
  )
}