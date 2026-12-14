"use client"

import { indexedCurrency, priceAttribute } from "@lib/search-client"
import { convertToLocale } from "@lib/util/money"
import { Text, clx } from "@modules/common/components/ui"

export type HitPricing = Record<string, unknown>

export type LiveProductPrice = {
  min_price: number | null
  max_price: number | null
}

type HitPriceProps = {
  hit: HitPricing
  currencyCode: string
  livePrice?: LiveProductPrice
}

const amount = (value: unknown) => (typeof value === "number" ? value : null)

const HitPrice = ({ hit, currencyCode, livePrice }: HitPriceProps) => {
  const normalizedCode = currencyCode?.toLowerCase()
  const currency_code =
    normalizedCode === "vnd" ? "vnd" : indexedCurrency(currencyCode)

  const hasLiveMin = typeof livePrice?.min_price === "number"
  const min_price = hasLiveMin
    ? livePrice.min_price!
    : amount(hit[priceAttribute("min_price", currencyCode)])

  const original_price = amount(
    hit[priceAttribute("original_price", currencyCode)]
  )
  const on_sale = hit[priceAttribute("on_sale", currencyCode)] === true

  if (min_price === null) {
    return null
  }

  const format = (value: number) =>
    convertToLocale({ amount: value, currency_code })

  return (
    <div className="flex items-center gap-x-2" data-testid="product-price">
      {on_sale && original_price !== null && (
        <Text
          className="line-through text-ui-fg-muted"
          data-testid="original-price"
        >
          {format(original_price)}
        </Text>
      )}
      <Text
        className={clx("text-ui-fg-muted whitespace-nowrap", {
          "text-ui-tag-red-text": on_sale,
        })}
        data-testid="price"
      >
        {format(min_price)}
      </Text>
    </div>
  )
}

export default HitPrice