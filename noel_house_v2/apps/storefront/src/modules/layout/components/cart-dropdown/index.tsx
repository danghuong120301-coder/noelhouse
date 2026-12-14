"use client"

import { toast } from "sonner"
import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react"
import { retrieveCart, updateLineItem } from "@lib/data/cart"
import { CART_UPDATED_EVENT, notifyCartUpdated } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import GiftPromotionBox from "@modules/cart/components/gift-promotion-box"
import { usePathname } from "next/navigation"
import { Fragment, useCallback, useEffect, useRef, useState } from "react"

const countItems = (cart?: HttpTypes.StoreCart | null) =>
  cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0

const CartDropdown = ({
  cart: serverCart,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  const [clientCart, setClientCart] = useState<HttpTypes.StoreCart | null>(null)
  const cartState = clientCart ?? serverCart
  const [activeTimer, setActiveTimer] = useState<NodeJS.Timeout | undefined>(undefined)
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false)
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null)

  const open = () => setCartDropdownOpen(true)
  const close = () => setCartDropdownOpen(false)

  const totalItems = countItems(cartState)
  // Tính tổng tiền hàng thực tế khách trả sau khuyến mãi & voucher (đã gồm VAT, chưa tính phí ship)
  const merchandiseTotal = Math.max(
    0,
    (cartState?.total ?? 0) - (cartState?.shipping_total ?? 0)
  )
  const itemRef = useRef<number>(totalItems || 0)

  const refreshCart = useCallback(
    () =>
      retrieveCart()
        .then((cart) => {
          setClientCart(cart)
          return cart
        })
        .catch(() => null),
    []
  )

  useEffect(() => {
    let isInitialLoad = true

    const load = () =>
      retrieveCart()
        .then((cart) => {
          if (isInitialLoad) {
            itemRef.current = countItems(cart)
            isInitialLoad = false
          }
          setClientCart(cart)
        })
        .catch(() => {})

    load()
    window.addEventListener(CART_UPDATED_EVENT, load)
    return () => window.removeEventListener(CART_UPDATED_EVENT, load)
  }, [])

  const changeQuantity = async (lineId: string, quantity: number, currentItem: any) => {
    if (quantity < 1) return

    const variant = currentItem?.variant
    const maxInventory =
      variant?.manage_inventory && !variant?.allow_backorder
        ? variant?.inventory_quantity
        : null

    if (maxInventory !== null && maxInventory !== undefined && quantity > maxInventory) {
      toast.error("Số lượng sản phẩm trong kho không đủ!", { id: "inventory-limit-toast" })
      return
    }

    setUpdatingItemId(lineId)
    try {
      await updateLineItem({ lineId, quantity })
      notifyCartUpdated()
    } catch (error: any) {
      console.error("Không cập nhật được số lượng:", error)
      if (error?.message?.includes("inventory")) {
        toast.error("Số lượng sản phẩm trong kho không đủ!", { id: "inventory-limit-toast" })
      } else {
        toast.error("Không cập nhật được số lượng, vui lòng thử lại.", { id: "inventory-error-toast" })
      }
    } finally {
      setUpdatingItemId(null)
    }
  }

  const timedOpen = () => {
    refreshCart()
    open()
    const timer = setTimeout(close, 5000)
    setActiveTimer(timer)
  }

  const openAndCancel = () => {
    if (activeTimer) {
      clearTimeout(activeTimer)
    }
    refreshCart()
    open()
  }

  useEffect(() => {
    return () => {
      if (activeTimer) {
        clearTimeout(activeTimer)
      }
    }
  }, [activeTimer])

  const pathname = usePathname()

  useEffect(() => {
    if (
      itemRef.current !== totalItems &&
      !pathname.includes("/cart") &&
      !cartDropdownOpen
    ) {
      timedOpen()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems, itemRef.current])

  return (
    <div
      className="h-full z-50"
      onMouseEnter={openAndCancel}
      onMouseLeave={close}
    >
      <Popover className="relative h-full">
        <PopoverButton className="h-full">
          <LocalizedClientLink
            className="hover:text-[#B8912F] transition-colors"
            href="/cart"
            data-testid="nav-cart-link"
          >{`Cart (${totalItems})`}</LocalizedClientLink>
        </PopoverButton>
        <Transition
          show={cartDropdownOpen}
          as={Fragment}
          enter="transition ease-out duration-200"
          enterFrom="opacity-0 translate-y-1"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-in duration-150"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-1"
        >
<PopoverPanel
            static
            className="mini-cart hidden small:block absolute top-[calc(100%+1px)] right-0 w-[450px] rounded-2xl border border-[#111111]/20 bg-[#EFE9DC] text-[#0F2E24] shadow-[0_28px_60px_-24px_rgba(15,46,36,0.5)]"
            data-testid="nav-cart-dropdown"
          >
            <div className="p-4 flex items-center justify-center rounded-t-2xl">
              <h3 className="text-large-semi">Cart</h3>
            </div>
            {cartState && cartState.items?.length ? (
              <>
                <div className="overflow-y-auto max-h-[320px] px-5 py-4 grid grid-cols-1 gap-y-6 no-scrollbar">
                  {cartState.items
                    .sort((a, b) => {
                      return (a.created_at ?? "") > (b.created_at ?? "")
                        ? -1
                        : 1
                    })
                    .map((item) => (
                      <div
                        className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-3.5"
                        key={item.id}
                        data-testid="cart-item"
                      >
                        <LocalizedClientLink
                          href={`/products/${item.product_handle}`}
                          className="w-[88px] shrink-0"
                        >
                          <Thumbnail
                            thumbnail={item.thumbnail}
                            images={item.variant?.product?.images}
                            size="square"
                            className="!rounded-xl !bg-[#F3EADB] !shadow-none"
                          />
                        </LocalizedClientLink>
                        <div className="flex flex-col justify-between min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-col min-w-0 flex-1">
                              <h3 className="text-base-regular truncate font-medium text-[#0F2E24]">
                                <LocalizedClientLink
                                  href={`/products/${item.product_handle}`}
                                  data-testid="product-link"
                                >
                                  {item.title}
                                </LocalizedClientLink>
                              </h3>
                              <LineItemOptions
                                variant={item.variant}
                                data-testid="cart-item-variant"
                                data-value={item.variant}
                              />
                              <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-xs text-[#5b554b] shrink-0">
                                  SL:
                                </span>
                                <div
                                  className="flex items-center justify-between border border-[#111111]/25 rounded-full bg-[#F3EADB] px-2 py-0.5 w-[92px] shrink-0"
                                  data-testid="cart-item-quantity"
                                  data-value={item.quantity}
                                >
                                  <button
                                    type="button"
                                    aria-label="Giảm số lượng"
                                    disabled={updatingItemId === item.id}
                                    onClick={() =>
                                      changeQuantity(item.id, item.quantity - 1, item)
                                    }
                                    className="flex h-5 w-5 items-center justify-center text-[#0F2E24] transition-colors hover:text-[#B8912F] disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    −
                                  </button>
                                  <span className="text-sm font-medium text-[#0F2E24]">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label="Tăng số lượng"
                                    disabled={updatingItemId === item.id}
                                    onClick={() =>
                                      changeQuantity(item.id, item.quantity + 1, item)
                                    }
                                    className="flex h-5 w-5 items-center justify-center text-[#0F2E24] transition-colors hover:text-[#B8912F] disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end shrink-0 text-right whitespace-nowrap">
                              <LineItemPrice
                                item={item}
                                style="tight"
                                currencyCode={cartState.currency_code}
                              />
                            </div>
                          </div>
                          <DeleteButton
                            id={item.id}
                            className="mt-1 w-fit"
                            data-testid="cart-item-remove-button"
                          />
                        </div>
                      </div>
                    ))}
                </div>

                {/* Khung hiển thị quà tặng kèm & tiến trình mốc quà */}
                <div className="px-5 pt-2">
                  <GiftPromotionBox cart={cartState} variant="drawer" />
                </div>

                <div className="px-5 py-4 flex flex-col gap-y-4 text-small-regular border-t border-[#111111]/15 rounded-b-2xl">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F2E24]">
                      Tổng cộng
                    </span>
                    <span
                      className="text-large-semi whitespace-nowrap"
                      data-testid="cart-subtotal"
                      data-value={merchandiseTotal}
                    >
                      {convertToLocale({
                        amount: merchandiseTotal,
                        currency_code: cartState.currency_code,
                      })}
                    </span>
                  </div>
                  <LocalizedClientLink href="/cart" passHref>
                    <Button
                      className="w-full h-10 !text-white"
                      data-testid="go-to-cart-button"
                    >
                      Đến giỏ hàng
                    </Button>
                  </LocalizedClientLink>
                </div>
              </>
            ) : (
              <div>
                <div className="flex py-16 flex-col gap-y-4 items-center justify-center">
                  <div className="bg-[#0F2E24] text-small-regular flex items-center justify-center w-6 h-6 rounded-full !text-[#EFE9DC]">
                    <span>0</span>
                  </div>
                  <span className="text-[#5b554b]">
                    Đang trống. Hãy thêm sản phẩm vào giỏ hàng của bạn.
                  </span>
                  <div>
                    <LocalizedClientLink href="/store">
                      <>
                        <span className="sr-only">Go to all products page</span>
                        <Button className="!text-white" onClick={close}>
                          Khám phá sản phẩm
                        </Button>
                      </>
                    </LocalizedClientLink>
                  </div>
                </div>
              </div>
            )}
          </PopoverPanel>
        </Transition>
      </Popover>
    </div>
  )
}

export default CartDropdown