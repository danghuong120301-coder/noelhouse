import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { addOrderLineItemsWorkflow } from "@medusajs/medusa/core-flows"
import { resolveOrderGiftTier } from "../utils/gift-promotion"

export default async function orderAddGiftItemSubscriber({
  event,
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve("logger")
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const orderModuleService = container.resolve(Modules.ORDER)
  const inventoryModuleService = container.resolve(Modules.INVENTORY)

  try {
    const { data: orders } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "total",
        "shipping_total",
        "summary.*",
        "metadata",
        "items.id",
        "items.variant_id",
      ],
      filters: { id: event.data.id },
    })

    const order = orders?.[0]
    if (!order) {
      logger.warn(`[Noel House Gift] Không tìm thấy order ${event.data.id}`)
      return
    }

    if (order.metadata?.noel_gift_processed) {
      return
    }

    const effectiveTotal = Number(
      order.summary?.current_order_total ?? order.total ?? 0
    )
    const shippingTotal = Number(order.shipping_total ?? 0)

    const { eligibleAmount, matchedTier } = resolveOrderGiftTier({
      total: effectiveTotal,
      shippingTotal,
    })

    logger.info(
      `[Noel House Gift] Order ${order.id} | effectiveTotal=${effectiveTotal} | shipping=${shippingTotal} | eligible=${eligibleAmount} | tier=${matchedTier?.id ?? "none"}`
    )

    if (!matchedTier || !matchedTier.variantId) {
      return
    }

    const { data: variants } = await query.graph({
      entity: "product_variant",
      fields: [
        "id",
        "title",
        "inventory_items.inventory_item_id",
      ],
      filters: { id: matchedTier.variantId },
    })

    const variant = variants?.[0]
    if (!variant) {
      logger.warn(
        `[Noel House Gift] Không tìm thấy variant ${matchedTier.variantId}`
      )
      return
    }

const inventoryItemId = variant.inventory_items?.[0]?.inventory_item_id
    let availableLevel: any = null

    if (inventoryItemId) {
      const levels = await inventoryModuleService.listInventoryLevels({
        inventory_item_id: inventoryItemId,
      })

      availableLevel = levels.find(
        (lvl) =>
          Number(lvl.stocked_quantity ?? 0) -
            Number(lvl.reserved_quantity ?? 0) >
          0
      )

      if (!availableLevel) {
        logger.warn(
          `[Noel House Gift] Hết tồn kho quà "${matchedTier.name}" cho đơn ${order.id}`
        )
        return
      }
    } else {
      logger.warn(
        `[Noel House Gift] Variant ${matchedTier.variantId} chưa gắn inventory item — vẫn thêm quà 0đ vào đơn ${order.id}`
      )
    }

    // Thêm line item quà 0đ vào đơn hàng qua workflow chuẩn
    const { result: addedItems } = await addOrderLineItemsWorkflow(container).run({
      input: {
        order_id: order.id,
        items: [
          {
            variant_id: variant.id,
            quantity: 1,
            unit_price: 0,
          },
        ],
      },
    })

    const createdItem = Array.isArray(addedItems) ? addedItems[0] : addedItems

    // Giữ tồn kho nếu có inventory item & location khả dụng
    if (inventoryItemId && availableLevel?.location_id) {
      const existingReservations =
        await inventoryModuleService.listReservationItems({
          inventory_item_id: inventoryItemId,
        })

      const alreadyReserved = existingReservations.some(
        (res: any) =>
          res.description?.includes(order.id) ||
          (createdItem?.id && res.line_item_id === createdItem.id)
      )

      if (!alreadyReserved) {
        await inventoryModuleService.createReservationItems([
          {
            line_item_id: createdItem?.id,
            inventory_item_id: inventoryItemId,
            location_id: availableLevel.location_id,
            quantity: 1,
            description: `Quà tặng kèm đơn hàng ${order.id}`,
          },
        ])
      }
    }
    await orderModuleService.updateOrders(order.id, {
      metadata: {
        ...(order.metadata ?? {}),
        noel_gift_processed: true,
        noel_gift_name: matchedTier.name,
      },
    })

    logger.info(
      `[Noel House Gift] Đã xử lý quà "${matchedTier.name}" (0đ) cho đơn ${order.id}`
    )
  } catch (err: any) {
    const detail =
      err?.message ||
      (typeof err === "object" ? JSON.stringify(err) : String(err))
    logger.error(
      `[Noel House Gift] Lỗi xử lý quà cho đơn ${event.data.id}: ${detail}`
    )
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}