"use client"

import type { SearchClient } from "instantsearch.js"
import { Configure, InstantSearch } from "react-instantsearch"

import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import StoreHits from "@modules/store/components/store-hits"
import StoreRefinements from "@modules/store/components/store-refinements"
import StoreSearchBox from "@modules/store/components/store-search-box"

const PRODUCT_LIMIT = 12
const CAMPAIGN_BADGE_LABEL = "Holiday Season Sale"
const DISCOUNT_LABEL = "UP TO 70%"

const StoreTemplate = ({ currencyCode }: { currencyCode: string }) => {
  return (
    <div className="py-6 content-container" data-testid="category-container">
      <div className="text-left mb-6 lg:mb-8 max-w-7xl mx-auto pl-4 lg:pl-1">
        <h1 className="font-sans text-[#0F2E24] tracking-tight flex items-baseline justify-start">
          <span className="font-light tracking-wide text-2xl sm:text-3xl lg:text-4xl">
            Tất cả sản phẩm
          </span>
        </h1>
      </div>
      <div className="flex flex-col small:flex-row small:items-start">
        <InstantSearch
          indexName={PRODUCT_INDEX_NAME}
          searchClient={searchClient as unknown as SearchClient}
          routing
          future={{ preserveSharedStateOnUnmount: true }}
        >
          <Configure hitsPerPage={PRODUCT_LIMIT} />
          <StoreRefinements currencyCode={currencyCode} />
          <div className="w-full min-w-0">
            <StoreSearchBox />

            {/* Cụm badge sale chính + dải ruy băng mô tả gọn gàng */}
            <div className="mt-5 mb-6 flex flex-wrap items-center gap-3.5">
              <div className="relative inline-flex w-fit flex-col select-none drop-shadow-[0_3px_8px_rgba(0,0,0,0.14)]">
                <div className="relative z-10 ml-7 mb-0.5 inline-flex items-center gap-1.5 rounded-t-xs bg-[#0F5C8E] pl-3.5 pr-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white whitespace-nowrap">
                  <span className="font-extrabold italic tracking-[0.14em]">
                    FLASH
                  </span>
                  <span className="text-white/50" aria-hidden="true">
                    •
                  </span>
                  <span className="text-white/95">{CAMPAIGN_BADGE_LABEL}</span>
                </div>

                <div className="relative z-20 inline-flex items-center rounded-xs bg-gradient-to-r from-[#B81424] via-[#D91E2A] to-[#B81424] pl-9 pr-3.5 py-1.5 text-white whitespace-nowrap">
                  <svg
                    viewBox="0 0 28 40"
                    className="absolute -left-3.5 -top-3.5 h-9 w-6 z-30 drop-shadow-[1px_2px_2px_rgba(0,0,0,0.3)]"
                    aria-hidden="true"
                  >
                    <polygon
                      points="13,0 26,0 16,15 25,15 6,40 11,21 2,21"
                      fill="#FFD400"
                    />
                  </svg>

                  <span className="text-sm sm:text-[15px] font-black italic uppercase tracking-wider leading-none">
                    SALE
                  </span>

                  <span className="ml-2 rounded-xs bg-[#FFD400] px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-[#4A0810]">
                    {DISCOUNT_LABEL}
                  </span>
                </div>
              </div>

              {/* Dải ruy băng phụ đơn giản bao quanh dòng mô tả */}
              <div className="relative inline-flex items-center rounded-r-xs border-l-4 border-[#DFBA73] bg-[#800020] pl-3 pr-4 py-2 text-[#FAF3EB] shadow-xs">
                <span className="text-xs sm:text-[13px] font-medium tracking-wide">
                  Ưu đãi mùa lễ hội áp dụng cho nhiều sản phẩm trên NoelHouse!!!
                </span>
              </div>
            </div>

            <StoreHits
              hitsPerPage={PRODUCT_LIMIT}
              currencyCode={currencyCode}
            />
          </div>
        </InstantSearch>
      </div>
    </div>
  )
}

export default StoreTemplate