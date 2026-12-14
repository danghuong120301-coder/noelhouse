import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"

type LineItemOptionsProps = {
  variant: HttpTypes.StoreProductVariant | undefined
  "data-testid"?: string
  "data-value"?: HttpTypes.StoreProductVariant
}

const LineItemOptions = ({
  variant,
  "data-testid": dataTestid,
  "data-value": dataValue,
}: LineItemOptionsProps) => {
  const sku = variant?.sku || ""
  let color = ""
  let size = ""

  // Tách chuỗi SKU theo dấu gạch ngang (-)
  // Ví dụ: VQNG-GOLD-M -> parts = ["VQNG", "GOLD", "M"]
  const parts = sku.split("-")

  if (parts.length >= 3) {
    // Giả định phần tử áp chót là Màu sắc (VD: GOLD) và phần tử cuối là Kích thước (VD: M)
    color = parts[parts.length - 2]
    size = parts[parts.length - 1]
  } else if (parts.length === 2) {
    // Trường hợp chỉ có 2 phần
    size = parts[1]
  }

  // Nếu không tách được từ SKU thì fallback về variant.title
  const displayTitle = variant?.title || ""

  return (
    <div
      data-testid={dataTestid}
      data-value={dataValue}
      className="flex flex-col text-sm text-[#5b554b] w-full overflow-hidden text-ellipsis gap-y-0.5"
    >
      {color || size ? (
        <span className="truncate">
          {color && (
            <>
              Màu sắc: <span className="font-medium text-[#0F2E24]">{color}</span>
            </>
          )}
          {color && size && <span className="mx-1.5 text-[#111111]/35">|</span>}
          {size && (
            <>
              Kích thước: <span className="font-medium text-[#0F2E24]">{size}</span>
            </>
          )}
        </span>
      ) : (
        <span>
          Phân loại: <span className="font-medium text-[#0F2E24]">{displayTitle}</span>
        </span>
      )}
    </div>
  )
}

export default LineItemOptions