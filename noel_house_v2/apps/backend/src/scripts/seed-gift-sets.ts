/**
 * Tạo collection "hop-qua" + 4 sản phẩm quà tặng cho section "Giftbox for you"
 * ở trang chủ storefront.
 *
 *   cd apps/backend
 *   npx medusa exec ./src/scripts/seed-gift-sets.ts
 *
 * Chạy lại nhiều lần cũng an toàn: collection được tìm theo handle, sản phẩm
 * nào đã có handle thì bỏ qua. Sản phẩm tạo ra không quản lý tồn kho
 * (manage_inventory: false) nên thêm vào giỏ được ngay, không cần nhập kho.
 */
import {
  createCollectionsWorkflow,
  createProductsWorkflow,
} from '@medusajs/medusa/core-flows'
import {
  ContainerRegistrationKeys,
  MedusaError,
  ProductStatus,
} from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

const COLLECTION_HANDLE = 'hop-qua'
const COLLECTION_TITLE = 'Hộp Quà'

/**
 * Ảnh dùng file có sẵn trong storefront (apps/storefront/public/images).
 * Đường dẫn tương đối nên trình duyệt tự trỏ về domain storefront.
 * Trong Medusa Admin ảnh sẽ không preview được — thay bằng ảnh upload thật
 * nếu bạn muốn xem trước ở đó.
 */
const GIFT_SETS = [
  {
    handle: 'nordic-warmth-set',
    title: 'Nordic Warmth Set',
    subtitle: 'Nến thơm & Trà thảo mộc',
    description:
      'Hộp quà Giáng sinh gồm nến thơm gỗ thông, trà thảo mộc và thiệp chúc mừng thiết kế riêng.',
    image: '/images/set_1.png',
    priceVnd: 1250000,
  },
  {
    handle: 'silent-night-deluxe',
    title: 'Silent Night Deluxe',
    subtitle: 'Cây thông mini & Đèn LED',
    description:
      'Cây thông mini trang trí cùng dây đèn LED ấm, sẵn sàng đặt lên bàn làm việc hoặc kệ sách.',
    image: '/images/set_2.png',
    priceVnd: 1850000,
  },
  {
    handle: 'cozy-winter-box',
    title: 'Cozy Winter Box',
    subtitle: 'Vòng nguyệt quế & Quả thông',
    description:
      'Vòng nguyệt quế kết tay từ lá khô tự nhiên, quả thông và ruy băng nhung đỏ.',
    image: '/images/set_3.png',
    priceVnd: 950000,
  },
  {
    handle: 'festive-glow-edition',
    title: 'Festive Glow Edition',
    subtitle: 'Bộ sưu tập trang trí cao cấp',
    description:
      'Bộ trang trí cao cấp gồm nến, quả châu và phụ kiện treo cho không gian Giáng sinh ấm cúng.',
    image: '/images/set_4.png',
    priceVnd: 2400000,
  },
]

/** Quy đổi thô cho store có nhiều currency (VND là giá gốc). */
const convertFromVnd = (amountVnd: number, currencyCode: string) =>
  currencyCode.toLowerCase() === 'vnd'
    ? amountVnd
    : Math.max(1, Math.round(amountVnd / 25000))

export default async function seedGiftSets({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  // ---- Điều kiện có sẵn của store -----------------------------------------
  const { data: salesChannels } = await query.graph({
    entity: 'sales_channel',
    fields: ['id', 'name'],
  })
  const { data: shippingProfiles } = await query.graph({
    entity: 'shipping_profile',
    fields: ['id'],
  })
  const { data: stores } = await query.graph({
    entity: 'store',
    fields: ['id', 'supported_currencies.currency_code'],
  })

  const salesChannel = salesChannels[0]
  const shippingProfile = shippingProfiles[0]

  if (!salesChannel || !shippingProfile) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      'Chưa có sales channel hoặc shipping profile. Chạy seed dữ liệu ban đầu trước.'
    )
  }

  const currencyCodes: string[] = (stores[0]?.supported_currencies ?? [])
    .map((currency) => currency?.currency_code)
    .filter((code): code is string => Boolean(code))

  if (!currencyCodes.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      'Store chưa cấu hình currency nào.'
    )
  }

  // ---- Collection "hop-qua" -----------------------------------------------
  const { data: existingCollections } = await query.graph({
    entity: 'product_collection',
    fields: ['id', 'handle'],
    filters: { handle: COLLECTION_HANDLE },
  })

  let collectionId = existingCollections[0]?.id as string | undefined

  if (!collectionId) {
    await createCollectionsWorkflow(container).run({
      input: {
        collections: [
          { title: COLLECTION_TITLE, handle: COLLECTION_HANDLE },
        ],
      },
    })

    const { data: createdCollections } = await query.graph({
      entity: 'product_collection',
      fields: ['id', 'handle'],
      filters: { handle: COLLECTION_HANDLE },
    })

    collectionId = createdCollections[0]?.id as string | undefined
    logger.info(`Đã tạo collection "${COLLECTION_TITLE}" (handle: ${COLLECTION_HANDLE})`)
  } else {
    logger.info(`Collection "${COLLECTION_HANDLE}" đã có, dùng lại.`)
  }

  if (!collectionId) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      'Không tạo được collection hop-qua.'
    )
  }

  // ---- Sản phẩm ------------------------------------------------------------
  const { data: existingProducts } = await query.graph({
    entity: 'product',
    fields: ['handle'],
  })
  const takenHandles = new Set(
    existingProducts.map((product) => product.handle).filter(Boolean)
  )

  const products = GIFT_SETS.filter((gift) => !takenHandles.has(gift.handle)).map(
    (gift) => ({
      title: gift.title,
      handle: gift.handle,
      subtitle: gift.subtitle,
      description: gift.description,
      status: ProductStatus.PUBLISHED,
      thumbnail: gift.image,
      images: [{ url: gift.image }],
      shipping_profile_id: shippingProfile.id,
      collection_id: collectionId,
      sales_channels: [{ id: salesChannel.id }],
      options: [{ title: 'Type', values: ['Gift set'] }],
      variants: [
        {
          title: 'Gift set',
          sku: `GIFT-${gift.handle.toUpperCase()}`,
          // Không quản lý tồn kho -> thêm vào giỏ được ngay
          manage_inventory: false,
          options: { Type: 'Gift set' },
          prices: currencyCodes.map((currency_code) => ({
            amount: convertFromVnd(gift.priceVnd, currency_code),
            currency_code,
          })),
        },
      ],
    })
  )

  if (!products.length) {
    logger.info('4 sản phẩm quà tặng đã tồn tại. Không cần tạo thêm.')
    return
  }

  await createProductsWorkflow(container).run({
    input: { products: products as never },
  })

  logger.info(`Đã tạo ${products.length} sản phẩm quà tặng.`)
  logger.info(
    `Xong. Mở http://localhost:8000 để xem section "Giftbox for you" và bấm "Thêm vào giỏ".`
  )
}
