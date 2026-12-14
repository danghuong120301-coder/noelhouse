import { redirect } from "next/navigation"

export default async function CustomerServicePage({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params
  redirect(`/${countryCode}/contact`)
}