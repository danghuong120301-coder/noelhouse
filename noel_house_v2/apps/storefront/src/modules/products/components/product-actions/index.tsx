"use client"

import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { isVariantInStock } from "@lib/util/inventory"
import { HttpTypes } from "@medusajs/types"
import Divider from "@modules/common/components/divider"
import { Button, clx } from "@modules/common/components/ui"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import { useParams, usePathname, useRouter } from "next/navigation"
import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const getDefaultVariant = (product: HttpTypes.StoreProduct) =>
  product.variants?.find(isVariantInStock) ?? product.variants?.[0]

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()

  const defaultVariant = useMemo(() => getDefaultVariant(product), [product])
  const defaultOptions = useMemo(
    () => optionsAsKeymap(defaultVariant?.options ?? null) ?? {},
    [defaultVariant]
  )

  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () => defaultOptions
  )

  const [isUrlVariantApplied, setIsUrlVariantApplied] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [isBuyingNow, setIsBuyingNow] = useState(false)
  const countryCode = useParams().countryCode as string

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return (
      product.variants.find((v) => {
        const variantOptions = optionsAsKeymap(v.options)
        return isEqual(variantOptions, options)
      }) ?? defaultVariant
    )
  }, [product.variants, options, defaultVariant])

  const resolvedSelectedVariant = selectedVariant ?? defaultVariant

  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    if (!product.variants?.length) {
      return
    }

    const params = new URLSearchParams(window.location.search)
    const variantId = params.get("v_id")
    const variant = variantId
      ? product.variants.find((v) => v.id === variantId)
      : defaultVariant

    if (!variant) {
      setOptions(defaultOptions)
      setIsUrlVariantApplied(true)
      return
    }

    const nextOptions = optionsAsKeymap(variant.options) ?? {}

    setOptions((prev) => {
      if (variantId) {
        return nextOptions
      }

      return Object.keys(prev).length ? prev : nextOptions
    })

    setIsUrlVariantApplied(true)
  }, [product.variants, defaultVariant, defaultOptions])

  useEffect(() => {
    if (!isUrlVariantApplied) {
      return
    }

    const params = new URLSearchParams(window.location.search)
    const currentUrlVariantId = params.get("v_id")
    const newVariantId = isValidVariant ? selectedVariant?.id : null

    if (currentUrlVariantId === newVariantId) {
      return
    }

    if (newVariantId) {
      params.set("v_id", newVariantId)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString(), { scroll: false })
  }, [selectedVariant, isValidVariant, isUrlVariantApplied, pathname, router])

  const inStock = useMemo(
    () => isVariantInStock(resolvedSelectedVariant),
    [resolvedSelectedVariant]
  )

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  const isBusy = isAdding || isBuyingNow

  const handleAddToCart = async () => {
    const targetVariant = isValidVariant ? resolvedSelectedVariant : undefined
    if (!targetVariant?.id || !isVariantInStock(targetVariant)) {
      return null
    }

    setIsAdding(true)

    try {
      await addToCart({
        variantId: targetVariant.id,
        quantity: 1,
        countryCode,
      })

      notifyCartUpdated()
      window.dispatchEvent(new Event("cart-updated"))
    } catch (error) {
      console.error("Lỗi thêm vào giỏ hàng:", error)
    } finally {
      setIsAdding(false)
    }
  }

const handleBuyNow = async () => {
    const targetVariant = isValidVariant ? resolvedSelectedVariant : undefined
    if (!targetVariant?.id || !isVariantInStock(targetVariant) || isBusy) {
      return
    }

    setIsBuyingNow(true)

    try {
      await addToCart({
        variantId: targetVariant.id,
        quantity: 1,
        countryCode,
      })

      const checkoutUrl = `/${countryCode}/checkout?step=address`
      router.push(checkoutUrl)
      window.location.assign(checkoutUrl)
    } catch (error) {
      console.error("Lỗi thanh toán ngay:", error)
      setIsBuyingNow(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!inStock || !isValidVariant || !resolvedSelectedVariant) {
      return
    }
    handleAddToCart()
  }

  const isButtonDisabled =
    !inStock ||
    !resolvedSelectedVariant ||
    !!disabled ||
    isBusy ||
    !isValidVariant

  return (
    <>
      <div className="flex flex-col gap-y-2" ref={actionsRef}>
        <form
          method="post"
          action={`/${countryCode}/cart/add`}
          onSubmit={handleSubmit}
          className="flex flex-col gap-y-2"
          {...{
            toolname: "add_to_cart",
            tooldescription:
              "Add the selected product variant to the shopping cart",
          }}
        >
          <input type="hidden" name="product_id" value={product.id} />
          <input
            type="hidden"
            name="variant_id"
            value={
              isValidVariant && inStock ? resolvedSelectedVariant?.id ?? "" : ""
            }
          />
          <input type="hidden" name="quantity" value="1" />
          <div>
            {(product.variants?.length ?? 0) > 1 && (
              <div className="flex flex-col gap-y-4">
                {(product.options || []).map((option) => {
                  return (
                    <div key={option.id}>
                      <OptionSelect
                        option={option}
                        current={options[option.id]}
                        updateOption={setOptionValue}
                        title={option.title ?? ""}
                        name={`options[${option.id}]`}
                        data-testid="product-options"
                        disabled={!!disabled || isBusy}
                      />
                    </div>
                  )
                })}
                <Divider />
              </div>
            )}
          </div>

          <ProductPrice product={product} variant={resolvedSelectedVariant} />

          {resolvedSelectedVariant && isValidVariant && (
            <div
              className="flex items-center gap-2"
              data-testid="product-availability"
            >
              {inStock ? (
                <span className="text-small-regular text-ui-fg-subtle">
                  Còn hàng
                </span>
              ) : (
                <span className="inline-block bg-[#800020] text-[#FFFDF9] text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1">
                  HẾT HÀNG
                </span>
              )}
            </div>
          )}

          <div className="flex flex-col gap-y-2.5 pt-1">
            <Button
              type="submit"
              disabled={isButtonDisabled}
              variant="primary"
              className={clx("w-full h-10", {
                "opacity-50 cursor-not-allowed": isButtonDisabled,
              })}
              isLoading={isAdding}
              data-testid="add-product-button"
            >
              {!resolvedSelectedVariant
                ? "Chọn phân loại"
                : "Thêm vào giỏ hàng"}
            </Button>

            {resolvedSelectedVariant && (
              <Button
                type="button"
                onClick={handleBuyNow}
                disabled={isButtonDisabled}
                variant="primary"
                className={clx(
                  "w-full h-10 !bg-[#B8001F] hover:!bg-[#6D2323] !text-[#FFFFFF] font-semibold border-0",
                  {
                    "opacity-50 cursor-not-allowed": isButtonDisabled,
                  }
                )}
                isLoading={isBuyingNow}
                data-testid="buy-now-button"
              >
                Thanh toán ngay
              </Button>
            )}
          </div>
        </form>
        <MobileActions
          product={product}
          variant={resolvedSelectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isBusy}
          show={!inView}
          optionsDisabled={!!disabled || isBusy}
        />
      </div>
    </>
  )
}