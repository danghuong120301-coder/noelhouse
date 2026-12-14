"use client"
import { RadioGroup, Radio as RadioGroupOption } from "@headlessui/react"
import { isManual, isStripeLike, paymentInfoMap } from "@lib/constants"
import { initiatePaymentSession } from "@lib/data/cart"
import { CheckCircleSolid, CreditCard } from "@medusajs/icons"
import ErrorMessage from "@modules/checkout/components/error-message"
import PaymentContainer, {
  StripePaymentContainer,
} from "@modules/checkout/components/payment-container"
import Divider from "@modules/common/components/divider"
import Radio from "@modules/common/components/radio"
import {
  Button,
  Container,
  Heading,
  Text,
  clx,
} from "@modules/common/components/ui"
import { HttpTypes } from "@medusajs/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

const Payment = ({
  cart,
  availablePaymentMethods,
}: {
  cart: HttpTypes.StoreCart
  availablePaymentMethods: { id: string }[]
}) => {
  const activeSession = cart.payment_collection?.payment_sessions?.find(
    (paymentSession) => paymentSession.status === "pending"
  )

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentComplete, setPaymentComplete] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    activeSession?.provider_id ?? ""
  )
  // State lưu lựa chọn phụ cho phương thức thủ công: "cod" hoặc "qr"
  const [subMethod, setSubMethod] = useState<"cod" | "qr">("cod")

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "payment"

  const setPaymentMethod = async (value: string) => {
    setError(null)

    if (value === "manual_cod" || value === "manual_qr") {
      setSelectedPaymentMethod("pp_system_default")
      setSubMethod(value === "manual_qr" ? "qr" : "cod")
      return
    }

    setSelectedPaymentMethod(value)
    if (isStripeLike(value)) {
      await initiatePaymentSession(cart, {
        provider_id: value,
      })
    }
  }

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards &&
    ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])
      ?.length > 0 &&
    cart?.total === 0
  )

  const paymentReady =
    (activeSession && (cart?.shipping_methods?.length ?? 0) !== 0) ||
    paidByGiftcard

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams)
      params.set(name, value)

      return params.toString()
    },
    [searchParams]
  )

  const handleEdit = () => {
    router.push(pathname + "?" + createQueryString("step", "payment"), {
      scroll: false,
    })
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const shouldInputPaymentDetails =
        isStripeLike(selectedPaymentMethod) && !activeSession

      const checkActiveSession =
        activeSession?.provider_id === selectedPaymentMethod

      if (!checkActiveSession) {
        await initiatePaymentSession(cart, {
          provider_id: selectedPaymentMethod,
        })
      }

      if (!shouldInputPaymentDetails) {
        return router.push(
          pathname + "?" + createQueryString("step", "review"),
          {
            scroll: false,
          }
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    setError(null)
  }, [isOpen])

  // Xác định giá trị đang được chọn cho RadioGroup
  const radioGroupValue = isManual(selectedPaymentMethod)
    ? `manual_${subMethod}`
    : selectedPaymentMethod

  // Tên hiển thị ở phần tóm tắt sau khi chọn xong
  const getSummaryTitle = (providerId?: string) => {
    if (!providerId) return ""
    if (isManual(providerId)) {
      return subMethod === "qr"
        ? "Chuyển khoản ngân hàng (Quét mã QR)"
        : "Thanh toán khi nhận hàng (COD)"
    }
    return paymentInfoMap[providerId]?.title || providerId
  }

  return (
    <div>
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className={clx(
            "flex flex-row text-3xl-regular gap-x-2 items-baseline",
            {
              "opacity-50 pointer-events-none select-none":
                !isOpen && !paymentReady,
            }
          )}
        >
          Thanh toán
          {!isOpen && paymentReady && <CheckCircleSolid />}
        </Heading>
        {!isOpen && paymentReady && (
          <Text>
            <button
              onClick={handleEdit}
              className="text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
              data-testid="edit-payment-button"
            >
              Chỉnh sửa
            </button>
          </Text>
        )}
      </div>
      <div>
        <div className={isOpen ? "block" : "hidden"}>
          {!paidByGiftcard && availablePaymentMethods?.length && (
            <>
              <RadioGroup
                value={radioGroupValue}
                onChange={(value: string) => setPaymentMethod(value)}
              >
                {availablePaymentMethods.map((paymentMethod) => {
                  // Tách phương thức thủ công thành 2 lựa chọn: COD và Chuyển khoản QR
                  if (isManual(paymentMethod.id)) {
                    return (
                      <div key={paymentMethod.id} className="flex flex-col">
                        {/* Lựa chọn 1: Thanh toán khi nhận hàng (COD) */}
                        <RadioGroupOption
                          value="manual_cod"
                          className={clx(
                            "flex flex-col gap-y-2 text-small-regular cursor-pointer py-4 border rounded-rounded px-8 mb-2 hover:shadow-borders-interactive-with-active",
                            {
                              "border-ui-border-interactive":
                                radioGroupValue === "manual_cod",
                            }
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-x-4">
                              <Radio
                                checked={radioGroupValue === "manual_cod"}
                              />
                              <Text className="text-base-regular">
                                Thanh toán khi nhận hàng (COD)
                              </Text>
                            </div>
                            <span className="justify-self-end text-ui-fg-base">
                              <CreditCard />
                            </span>
                          </div>
                        </RadioGroupOption>

                        {/* Lựa chọn 2: Chuyển khoản ngân hàng (Quét mã QR) */}
                        <RadioGroupOption
                          value="manual_qr"
                          className={clx(
                            "flex flex-col gap-y-2 text-small-regular cursor-pointer py-4 border rounded-rounded px-8 mb-2 hover:shadow-borders-interactive-with-active",
                            {
                              "border-ui-border-interactive":
                                radioGroupValue === "manual_qr",
                            }
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-x-4">
                              <Radio
                                checked={radioGroupValue === "manual_qr"}
                              />
                              <Text className="text-base-regular">
                                Chuyển khoản ngân hàng (Quét mã QR)
                              </Text>
                            </div>
                            <span className="justify-self-end text-ui-fg-base">
                              <CreditCard />
                            </span>
                          </div>

                          {/* Khung hiển thị mã QR giả lập khi được chọn */}
                          {radioGroupValue === "manual_qr" && (
                            <div className="mt-4 p-4 border border-[#800020]/30 rounded-lg bg-[#E8DCC4]/40 flex flex-col items-center text-center">
                              <p className="font-semibold text-[#123F36] mb-2">
                                Quét mã QR để thanh toán cho Noel House
                              </p>
                              <img
                                src="/images/qr-noelhouse.jpg"
                                alt="Mã QR chuyển khoản Noel House"
                                className="w-48 h-48 object-contain rounded-md border bg-white p-2"
                              />
                              <div className="mt-3 text-sm text-gray-700 space-y-1">
                                <p>
                                  Ngân hàng: <strong>Vietcombank</strong>
                                </p>
                                <p>
                                  Số tài khoản: <strong>0123456789</strong> -
                                  Chủ TK: <strong>NOEL HOUSE</strong>
                                </p>
                                <p>
                                  Nội dung CK:{" "}
                                  <strong>NOELHOUSE + SĐT đặt hàng</strong>
                                </p>
                              </div>
                            </div>
                          )}
                        </RadioGroupOption>
                      </div>
                    )
                  }

                  return (
                    <div key={paymentMethod.id}>
                      {isStripeLike(paymentMethod.id) ? (
                        <StripePaymentContainer
                          paymentProviderId={paymentMethod.id}
                          selectedPaymentOptionId={selectedPaymentMethod}
                          paymentInfoMap={paymentInfoMap}
                          setError={setError}
                          setPaymentComplete={setPaymentComplete}
                        />
                      ) : (
                        <PaymentContainer
                          paymentInfoMap={paymentInfoMap}
                          paymentProviderId={paymentMethod.id}
                          selectedPaymentOptionId={selectedPaymentMethod}
                        />
                      )}
                    </div>
                  )
                })}
              </RadioGroup>
            </>
          )}

          {paidByGiftcard && (
            <div className="flex flex-col w-1/3">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                Phương thức thanh toán
              </Text>
              <Text
                className="txt-medium text-ui-fg-subtle"
                data-testid="payment-method-summary"
              >
                Thẻ quà tặng
              </Text>
            </div>
          )}

          <ErrorMessage
            error={error}
            data-testid="payment-method-error-message"
          />

          <Button
            size="large"
            className="mt-6"
            onClick={handleSubmit}
            isLoading={isLoading}
            disabled={
              (isStripeLike(selectedPaymentMethod) && !paymentComplete) ||
              (!selectedPaymentMethod && !paidByGiftcard)
            }
            data-testid="submit-payment-button"
          >
            {!activeSession && isStripeLike(selectedPaymentMethod)
              ? "Nhập thông tin thanh toán"
              : "Tiếp tục xem lại"}
          </Button>
        </div>

        <div className={isOpen ? "hidden" : "block"}>
          {cart && paymentReady && activeSession ? (
            <div className="flex items-start gap-x-1 w-full">
              <div className="flex flex-col w-1/3">
                <Text className="txt-medium-plus text-ui-fg-base mb-1">
                  Phương thức thanh toán
                </Text>
                <Text
                  className="txt-medium text-ui-fg-subtle"
                  data-testid="payment-method-summary"
                >
                  {getSummaryTitle(activeSession?.provider_id)}
                </Text>
              </div>
              <div className="flex flex-col w-1/3">
                <Text className="txt-medium-plus text-ui-fg-base mb-1">
                  Chi tiết thanh toán
                </Text>
                <div
                  className="flex gap-2 txt-medium text-ui-fg-subtle items-center"
                  data-testid="payment-details-summary"
                >
                  <Container className="flex items-center h-7 w-fit p-2 bg-ui-button-neutral-hover">
                    {paymentInfoMap[selectedPaymentMethod]?.icon || (
                      <CreditCard />
                    )}
                  </Container>
                  <Text>
                    {subMethod === "qr"
                      ? "Đã hiển thị mã QR chuyển khoản"
                      : "Thanh toán tiền mặt khi nhận hàng"}
                  </Text>
                </div>
              </div>
            </div>
          ) : paidByGiftcard ? (
            <div className="flex flex-col w-1/3">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                Phương thức thanh toán
              </Text>
              <Text
                className="txt-medium text-ui-fg-subtle"
                data-testid="payment-method-summary"
              >
                Thẻ quà tặng
              </Text>
            </div>
          ) : null}
        </div>
      </div>
      <Divider className="mt-8" />
    </div>
  )
}

export default Payment