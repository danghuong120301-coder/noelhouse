import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

// Nhãn trạng thái do Medusa trả về dạng snake_case tiếng Anh -> dịch sang tiếng Việt
const STATUS_LABELS: Record<string, string> = {
  // Trạng thái xử lý & giao hàng (Fulfillment)
  not_fulfilled: "Chưa giao hàng",
  partially_fulfilled: "Giao hàng một phần",
  fulfilled: "Đã giao hàng",
  not_shipped: "Chưa gửi hàng",
  partially_shipped: "Đã gửi một phần",
  shipped: "Đã gửi hàng",
  in_transit: "Đang vận chuyển",
  partially_delivered: "Đã nhận một phần",
  delivered: "Đã nhận",
  partially_returned: "Trả hàng một phần",
  returned: "Đã trả hàng",
  canceled: "Đã huỷ",
  cancelled: "Đã huỷ",

  // Trạng thái thanh toán & hoàn tiền (Payment)
  not_paid: "Chưa thanh toán",
  awaiting: "Chờ xử lý",
  authorized: "Đã uỷ quyền",
  partially_authorized: "Uỷ quyền một phần",
  captured: "Đã thanh toán",
  partially_captured: "Thanh toán một phần",
  partially_paid: "Thanh toán một phần",
  refunded: "Đã hoàn tiền",
  partially_refunded: "Hoàn tiền một phần",
  requires_action: "Cần xử lý thêm",
}

const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const formatStatus = (str?: string | null) => {
    if (!str) {
      return "Đang cập nhật"
    }

    const normalized = str.trim().toLowerCase()

    if (STATUS_LABELS[normalized]) {
      return STATUS_LABELS[normalized]
    }

    const formatted = normalized.split("_").join(" ")

    return formatted.slice(0, 1).toUpperCase() + formatted.slice(1)
  }

  return (
    <div>
      <Text>
        Chúng tôi đã gửi chi tiết xác nhận đơn hàng tới{" "}
        <span
          className="text-ui-fg-medium-plus font-semibold"
          data-testid="order-email"
        >
          {order.email}
        </span>
        .
      </Text>
      <Text className="mt-2">
        Ngày đặt hàng:{" "}
        <span data-testid="order-date">
        {new Date(order.created_at).toLocaleDateString("vi-VN", {
          weekday: "long",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })}
        </span>
      </Text>
      <Text className="mt-2 text-ui-fg-interactive">
        Mã đơn hàng: <span data-testid="order-id">{order.display_id}</span>
      </Text>

      <div className="flex items-center text-compact-small gap-x-4 mt-4">
        {showStatus && (
          <>
            <Text>
              Trạng thái đơn hàng:{" "}
              <span className="text-ui-fg-subtle" data-testid="order-status">
                {formatStatus(order.fulfillment_status)}
              </span>
            </Text>
            <Text>
              Trạng thái thanh toán:{" "}
              <span
                className="text-ui-fg-subtle"
                data-testid="order-payment-status"
              >
                {formatStatus(order.payment_status)}
              </span>
            </Text>
          </>
        )}
      </div>
    </div>
  )
}

export default OrderDetails