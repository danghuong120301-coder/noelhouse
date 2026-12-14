import { Text } from "@modules/common/components/ui"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import {
  computeSaleAmount,
  getCategoryDiscountPercent,
} from "@lib/util/category-sale"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"

export default async function ProductPreview({
  product,
  isFeatured,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({
    product,
  })

  const discountPercent = cheapestPrice
    ? getCategoryDiscountPercent(product.categories)
    : null

  const rawPriceNumber =
    typeof cheapestPrice?.calculated_price_number === "number"
      ? cheapestPrice.calculated_price_number
      : typeof cheapestPrice?.original_price_number === "number"
      ? cheapestPrice.original_price_number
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
    cheapestPrice?.currency_code ||
    _region?.currency_code ||
    "vnd"

  const salePrice =
    hasCategorySale && saleRawAmount !== null
      ? convertToLocale({
          amount: saleRawAmount,
          currency_code: currencyCode,
        })
      : null

  return (
    <LocalizedClientLink href={`/products/${product.handle}`} className="group block">
      <div data-testid="product-wrapper" className="product-card">
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          alt={product.title}
          size="full"
          isFeatured={isFeatured}
          className="!rounded-none !bg-transparent !p-0 !shadow-none"
        />
        <div className="flex txt-compact-medium items-start justify-between gap-3 px-4 py-3.5">
          <Text className="text-ui-fg-subtle" data-testid="product-title">
            {product.title}
          </Text>
          <div className="flex shrink-0 items-center gap-x-2">
            {cheapestPrice && (
              <PreviewPrice
                price={cheapestPrice}
                salePrice={salePrice}
                discountPercent={discountPercent}
              />
            )}
          </div>
        </div>
      </div>
    </LocalizedClientLink>
  )
}