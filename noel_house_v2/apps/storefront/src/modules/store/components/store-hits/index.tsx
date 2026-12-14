"use client"

import type { Hit } from "instantsearch.js"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { useHits, useInstantSearch } from "react-instantsearch"

import {
  getProductPricesByHandles,
  type ProductStockPriceInfo,
} from "@lib/data/products"
import useSearchSettled from "@lib/hooks/use-search-settled"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import SearchPagination from "./pagination"
import HitPrice, { HitPricing } from "./price"

type ProductHit = Hit<
  {
    title: string | null
    handle: string | null
    thumbnail: string | null
  } & HitPricing
>

type StoreHitsProps = {
  hitsPerPage: number
  currencyCode: string
}

const StoreHits = ({ hitsPerPage, currencyCode }: StoreHitsProps) => {
  const { items } = useHits<ProductHit>()
  const { status, error, indexUiState } = useInstantSearch()
  const { isSearching, hasNoResultsYet } = useSearchSettled()
  const params = useParams<{ countryCode?: string }>()

  const [liveInfo, setLiveInfo] = useState<
    Record<string, ProductStockPriceInfo>
  >({})

  const pageHandles = useMemo(() => {
    return Array.from(
      new Set(
        items
          .map((hit) => hit.handle)
          .filter((handle): handle is string => Boolean(handle))
      )
    )
  }, [items])

  useEffect(() => {
    let active = true

    if (!pageHandles.length) {
      return
    }

    const firstSegment =
      typeof window !== "undefined"
        ? window.location.pathname.split("/").filter(Boolean)[0]
        : undefined

    const resolvedCountry =
      params?.countryCode ||
      (firstSegment && firstSegment.length === 2 ? firstSegment : "vn")

    getProductPricesByHandles({
      handles: pageHandles,
      countryCode: resolvedCountry,
    })
      .then((res) => {
        if (active && res) {
          setLiveInfo((prev) => ({ ...prev, ...res }))
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [pageHandles, currencyCode, params?.countryCode])

  const { page, ...refinements } = indexUiState
  const currentPage = page ?? 1
  const refinementKey = JSON.stringify(refinements)

  const settled = useRef({ page: currentPage, refinementKey })

  useEffect(() => {
    if (!isSearching) {
      settled.current = { page: currentPage, refinementKey }
    }
  }, [isSearching, currentPage, refinementKey])

  const isPagingOnly =
    refinementKey === settled.current.refinementKey &&
    currentPage !== settled.current.page

  const showSkeleton = hasNoResultsYet || (isSearching && isPagingOnly)

  if (status === "error") {
    return (
      <Text
        className="py-16 text-center text-ui-fg-error"
        data-testid="products-error"
      >
        Không thể tải sản phẩm.
        {error?.message ? `: ${error.message}` : "."}
      </Text>
    )
  }

  return (
    <>
      {showSkeleton ? (
        <SkeletonProductGrid numberOfProducts={hitsPerPage} />
      ) : !items.length ? (
        <Text
          className="py-16 text-center text-ui-fg-subtle"
          data-testid="no-products"
        >
          Không tìm thấy sản phẩm phù hợp.
        </Text>
      ) : (
        <ul
          className="grid grid-cols-2 w-full small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8"
          data-testid="products-list"
        >
          {items.map((hit) => {
            if (!hit.handle) return null
            const info = liveInfo[hit.handle]
            const isOutOfStock = info ? !info.in_stock : false

            return (
              <li key={hit.objectID}>
                <LocalizedClientLink
                  href={`/products/${hit.handle}`}
                  className="group block"
                >
                  <div
                    data-testid="product-wrapper"
                    className="product-card relative"
                  >
                    <div className="relative">
                      <Thumbnail
                        thumbnail={hit.thumbnail}
                        size="full"
                        className="!rounded-none !bg-transparent !p-0 !shadow-none"
                      />
                      {isOutOfStock && (
                        <span className="absolute top-3 left-3 z-10 bg-[#800020] text-[#FFFDF9] text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1">
                          HẾT HÀNG
                        </span>
                      )}
                    </div>
                    <div className="flex txt-compact-medium items-baseline justify-between gap-2 px-4 py-3.5">
                      <Text
                        className="text-ui-fg-subtle min-w-0 flex-1 truncate"
                        data-testid="product-title"
                      >
                        {hit.title}
                      </Text>
                      <div className="shrink-0">
                        <HitPrice
                          hit={hit}
                          currencyCode={currencyCode}
                          livePrice={
                            info
                              ? {
                                  min_price: info.min_price,
                                  max_price: info.max_price,
                                }
                              : undefined
                          }
                        />
                      </div>
                    </div>
                  </div>
                </LocalizedClientLink>
              </li>
            )
          })}
        </ul>
      )}
      <SearchPagination />
    </>
  )
}

export default StoreHits