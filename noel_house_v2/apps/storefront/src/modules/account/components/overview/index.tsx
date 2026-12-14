"use client"

import { useEffect, useState } from "react"
import { Container } from "@modules/common/components/ui"
import ChevronDown from "@modules/common/icons/chevron-down"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import {
  consumeJustRegisteredEmail,
  hasCompletedPriorOrder,
  setWelcomeVoucherStatus,
  WELCOME_VOUCHER_CODE,
  WELCOME_VOUCHER_DISCOUNT,
  WELCOME_VOUCHER_MIN_SUBTOTAL,
} from "@lib/util/voucher-wallet"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = ({ customer, orders }: OverviewProps) => {
  const [showWelcomePopup, setShowWelcomePopup] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  useEffect(() => {
    const email = customer?.email
    console.log("[NOEL100] customer?.email:", email)
    console.log(
      "[NOEL100] sessionStorage before consume:",
      typeof window !== "undefined"
        ? window.sessionStorage.getItem("noelhouse_just_registered_email")
        : null
    )

    if (!email) return

const isJustRegistered = consumeJustRegisteredEmail(email)
    const hasPriorOrder = hasCompletedPriorOrder(orders)
    console.log("[NOEL100] result:", { isJustRegistered, hasPriorOrder, orders })

    if (isJustRegistered && !hasPriorOrder) {
      setShowWelcomePopup(true)
    }
  }, [customer?.email, orders])

  const handleClaimVoucher = () => {
    setWelcomeVoucherStatus("unused", customer?.email)
    setShowWelcomePopup(false)
  }

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(WELCOME_VOUCHER_CODE)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  }

  return (
    <div data-testid="overview-page-wrapper">
      {showWelcomePopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          data-testid="welcome-voucher-modal"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-[#DFBA73]/60 bg-[#FAF6EE] p-6 text-[#1F2924] shadow-xl">
            <button
              type="button"
              onClick={() => setShowWelcomePopup(false)}
              aria-label="Đóng thông báo"
              className="absolute right-4 top-4 rounded-md px-2 py-1 text-sm text-neutral-500 hover:bg-black/5 hover:text-neutral-800"
            >
              ✕
            </button>

            <span className="inline-block rounded-full bg-[#7A0B1D]/10 px-3 py-1 text-xs font-semibold text-[#7A0B1D]">
              Chào mừng thành viên mới NoelHouse
            </span>

            <h2 className="mt-3 text-xl font-semibold text-[#0F2E24]">
              Tặng bạn ưu đãi giảm{" "}
              {convertToLocale({
                amount: WELCOME_VOUCHER_DISCOUNT,
                currency_code: "vnd",
              })}{" "}
              cho đơn đầu tiên!
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-neutral-700">
              Áp dụng cho đơn hàng đầu tiên từ{" "}
              <span className="font-semibold">
                {convertToLocale({
                  amount: WELCOME_VOUCHER_MIN_SUBTOTAL,
                  currency_code: "vnd",
                })}
              </span>
              , trừ trực tiếp vào tiền hàng trước thuế (không trừ phí vận chuyển).
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-[#7A0B1D]/45 bg-white px-4 py-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                  Mã ưu đãi của bạn
                </p>
                <p className="font-mono text-base font-bold text-[#7A0B1D]">
                  {WELCOME_VOUCHER_CODE}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="rounded-lg border border-[#7A0B1D]/30 bg-[#FAF6EE] px-3 py-1.5 text-xs font-semibold text-[#7A0B1D] hover:bg-[#7A0B1D]/10"
              >
                {copiedCode ? "Đã sao chép" : "Sao chép mã"}
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowWelcomePopup(false)}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
              >
                Để sau
              </button>

              <LocalizedClientLink
                href="/store"
                onClick={handleClaimVoucher}
                className="inline-flex items-center justify-center rounded-lg bg-[#0F2E24] px-4 py-2 text-sm font-semibold text-white hover:bg-[#174234]"
              >
                Nhận mã & Mua sắm ngay
              </LocalizedClientLink>
            </div>
          </div>
        </div>
      )}

      <div className="hidden small:block">
        <div className="text-xl-semi flex justify-between items-center mb-4">
          <span data-testid="welcome-message" data-value={customer?.first_name}>
            Xin chào {customer?.first_name}
          </span>
          <span className="text-small-regular text-ui-fg-base">
            Đã đăng nhập với tư cách:{" "}
            <span
              className="font-semibold"
              data-testid="customer-email"
              data-value={customer?.email}
            >
              {customer?.email}
            </span>
          </span>
        </div>
        <div className="flex flex-col py-8 border-t border-gray-200">
          <div className="flex flex-col gap-y-4 h-full col-span-1 row-span-2 flex-1">
            <div className="flex items-start gap-x-16 mb-4">
              <div className="flex flex-col gap-y-2">
                <h3 className="text-large-semi">Hồ sơ</h3>
                <div className="flex items-end gap-x-2">
                  <span
                    className="text-3xl-semi leading-none"
                    data-testid="customer-profile-completion"
                    data-value={getProfileCompletion(customer)}
                  >
                    {getProfileCompletion(customer)}%
                  </span>
                  <span className="uppercase text-base-regular text-ui-fg-subtle">
                    Đã hoàn thành
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-y-2">
                <h3 className="text-large-semi">Địa chỉ</h3>
                <div className="flex items-end gap-x-2">
                  <span
                    className="text-3xl-semi leading-none"
                    data-testid="addresses-count"
                    data-value={customer?.addresses?.length || 0}
                  >
                    {customer?.addresses?.length || 0}
                  </span>
                  <span className="uppercase text-base-regular text-ui-fg-subtle">
                    Đã lưu
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-y-4">
              <div className="flex items-center gap-x-2">
                <h3 className="text-large-semi">Đơn hàng gần đây</h3>
              </div>
              <ul
                className="flex flex-col gap-y-4"
                data-testid="orders-wrapper"
              >
                {orders && orders.length > 0 ? (
                  orders.slice(0, 5).map((order) => {
                    return (
                      <li
                        key={order.id}
                        data-testid="order-wrapper"
                        data-value={order.id}
                      >
                        <LocalizedClientLink
                          href={`/account/orders/details/${order.id}`}
                        >
                          <Container className="bg-gray-50 flex justify-between items-center p-4">
                            <div className="grid grid-cols-3 grid-rows-2 text-small-regular gap-x-4 flex-1">
                              <span className="font-semibold">Ngày đặt hàng</span>
                              <span className="font-semibold">
                                Số lượng sản phẩm
                              </span>
                              <span className="font-semibold">
                                Tổng tiền
                              </span>
                              <span data-testid="order-created-date">
                                {new Date(order.created_at).toLocaleDateString(
                                  "vi-VN",
                                  {
                                    weekday: "long",
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                  }
                                )}
                              </span>
                              <span
                                data-testid="order-id"
                                data-value={order.display_id}
                              >
                                #{order.display_id}
                              </span>
                              <span data-testid="order-amount">
                                {convertToLocale({
                                  amount: order.total,
                                  currency_code: order.currency_code,
                                })}
                              </span>
                            </div>
                            <button
                              className="flex items-center justify-between"
                              data-testid="open-order-button"
                            >
                              <span className="sr-only">
                                Mã đơn hàng #{order.display_id}
                              </span>
                              <ChevronDown className="-rotate-90" />
                            </button>
                          </Container>
                        </LocalizedClientLink>
                      </li>
                    )
                  })
                ) : (
                  <span data-testid="no-orders-message">
                    Không có đơn hàng gần đây
                  </span>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview