import { retrieveCustomer } from "@lib/data/customer"
// TODO: Re-add Toaster component when needed
import AccountLayout from "@modules/account/templates/account-layout"
import WelcomeVoucherTrigger from "@modules/account/components/welcome-voucher-trigger"

export default async function AccountPageLayout({
  dashboard,
  login,
}: {
  dashboard?: React.ReactNode
  login?: React.ReactNode
}) {
  const customer = await retrieveCustomer().catch(() => null)

  return (
    <AccountLayout customer={customer}>
      {customer ? (
        <>
          <WelcomeVoucherTrigger email={customer.email} />
          {dashboard}
        </>
      ) : (
        login
      )}
      {/* TODO: Re-add Toaster component when needed */}
    </AccountLayout>
  )
}