import type { HttpTypes } from "@medusajs/types"
import { Metadata } from "next"
import CollectionsShowcase from "@modules/home/components/collections-showcase"
import Hero from "@modules/home/components/hero"
import { listCategories, getCategoryByHandle } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { getRegion, listRegions } from "@lib/data/regions"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"
import About from "@modules/home/components/about"
import CountdownBanner from "@modules/home/components/countdown"
import PromoBannerCarousel from "@modules/home/components/promo-banner-carousel"
import FeaturedGiftSets from "@modules/home/components/featured-gift-sets"
import ServiceCommitments from "@modules/home/components/service-comitments"
import Customer from "@modules/home/components/customer"
import Blog from "@modules/home/components/blog"


export const dynamic = "force-static"
export const revalidate = 60

// Đổi lại nếu handle danh mục Giftbox trên Medusa Admin khác "giftbox"
const GIFTBOX_CATEGORY_HANDLE = "giftbox"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])

  return {
    title: "Noelhouse - Trang trí Giáng sinh",
    description:
      "Cây thông, vòng nguyệt quế và phụ kiện trang trí Giáng sinh cao cấp cho ngôi nhà của bạn.",
    openGraph: {
      title: "Noelhouse - Trang trí Giáng sinh",
      description:
        "Cây thông, vòng nguyệt quế và phụ kiện trang trí Giáng sinh cao cấp cho ngôi nhà của bạn.",
      url: `${origin}/${countryCode}`,
      siteName: "Noelhouse",
      type: "website",
      locale: "vi_VN",
    },
    alternates: {
      canonical: `${origin}/${countryCode}`,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `en-${code.toUpperCase()}`,
            `${origin}/${code}`,
          ])
        ),
        "x-default": origin,
      },
    },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params
  const { countryCode } = params

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  // 1. Tìm danh mục Giftbox theo handle, có dự phòng tìm theo listCategories nếu handle khác
  let giftboxCategory: HttpTypes.StoreProductCategory | undefined =
    await getCategoryByHandle([GIFTBOX_CATEGORY_HANDLE])

  if (!giftboxCategory) {
    const categories = await listCategories({ limit: 100 })
    giftboxCategory = categories?.find(
      (cat) =>
        cat.handle?.toLowerCase() === GIFTBOX_CATEGORY_HANDLE ||
        cat.handle?.toLowerCase() === "gift-box" ||
        cat.handle?.toLowerCase() === "hop-qua" ||
        cat.name?.toLowerCase().includes("giftbox")
    )
  }

  // 2. Lấy tối đa 4 sản phẩm thật thuộc danh mục Giftbox (kèm giá đã tính theo region)
  let giftSetProducts = giftboxCategory
    ? (
        await listProducts({
          regionId: region.id,
          queryParams: {
            category_id: [giftboxCategory.id],
            limit: 4,
            fields: "*variants.calculated_price",
          },
        })
      ).response.products
    : []

  // Dự phòng: nếu danh mục chưa có sản phẩm thì thử lấy từ collection hop-qua / gift-sets
  if (giftSetProducts.length === 0) {
    const { collections } = await listCollections({
      fields: "id, handle, title",
    })
    const giftCollection = collections?.find(
      (collection) =>
        collection.handle === "hop-qua" || collection.handle === "gift-sets"
    )

    if (giftCollection) {
      giftSetProducts = (
        await listProducts({
          regionId: region.id,
          queryParams: {
            collection_id: giftCollection.id,
            limit: 4,
            fields: "*variants.calculated_price",
          },
        })
      ).response.products
    }
  }

  const giftboxHref = `/categories/${giftboxCategory?.handle || GIFTBOX_CATEGORY_HANDLE}`

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const homeUrl = `${origin}/${countryCode}`
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <main className="w-full max-w-full overflow-x-clip relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <Hero />
      <About />
      <CountdownBanner />
      <PromoBannerCarousel />
      <FeaturedGiftSets
        products={giftSetProducts}
        categoryHref={giftboxHref}
      />
      <CollectionsShowcase />
      <ServiceCommitments />
      <Customer />
      <Blog />
    </main>
  )
}