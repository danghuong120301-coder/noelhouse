import { Text, clx } from "@modules/common/components/ui"
import { VariantPrice } from "types/global"

type PreviewPriceProps = {
  price: VariantPrice
  salePrice?: string | null
  discountPercent?: number | null
}

export default async function PreviewPrice({
  price,
  salePrice,
  discountPercent,
}: PreviewPriceProps) {
  if (!price) {
    return null
  }

  const hasCustomCategorySale = Boolean(
    salePrice && discountPercent && discountPercent > 0
  )

  if (hasCustomCategorySale) {
    return (
      <div className="flex flex-wrap items-baseline gap-x-2">
        <Text
          className="font-semibold text-[#7A0B1D]"
          data-testid="price"
        >
          {salePrice}
        </Text>
        <Text
          className="line-through text-ui-fg-muted text-small-regular"
          data-testid="original-price"
        >
          {price.calculated_price || price.original_price}
        </Text>
        <span className="rounded bg-[#7A0B1D]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#7A0B1D]">
          -{discountPercent}%
        </span>
      </div>
    )
  }

  return (
    <>
      {price.price_type === "sale" && (
        <Text
          className="line-through text-ui-fg-muted"
          data-testid="original-price"
        >
          {price.original_price}
        </Text>
      )}
      <Text
        className={clx("text-ui-fg-muted", {
          "text-ui-fg-interactive": price.price_type === "sale",
        })}
        data-testid="price"
      >
        {price.calculated_price}
      </Text>
    </>
  )
}