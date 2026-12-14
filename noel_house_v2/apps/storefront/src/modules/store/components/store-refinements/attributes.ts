import { PRODUCT_INDEX_NAME, priceAttribute } from "@lib/search-client"

export const OPTION_VALUES_ATTRIBUTE = "option_values"
export const CATEGORY_ATTRIBUTE = "category"
// The index calls the product's tags "labels".
export const LABELS_ATTRIBUTE = "labels"

export const getSortOptions = (currencyCode: string) => {
  const minPrice = priceAttribute("min_price", currencyCode)

  return [
    { value: PRODUCT_INDEX_NAME, label: "Liên quan nhất" },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/created_at:desc`,
      label: "Mới nhất",
    },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/${minPrice}:asc`,
      label: "Giá: Thấp đến Cao",
    },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/${minPrice}:desc`,
      label: "Giá: Cao đến Thấp",
    },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/title:asc`,
      label: "Tên: A -> Z",
    },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/title:desc`,
      label: "Tên: Z -> A",
    },
  ]
}