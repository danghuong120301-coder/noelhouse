import { Metadata } from "next"
import { notFound } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { retrieveCustomer } from "@lib/data/customer"
import { listMyContactMessages } from "@lib/data/contact"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Lời nhắn & Phản hồi",
  description: "Xem lời nhắn liên hệ đã gửi và phản hồi từ NoelHouse.",
}

export default async function AccountContactsPage() {
  const customer = await retrieveCustomer().catch(() => null)

  if (!customer) {
    notFound()
  }

  const contactMessages = await listMyContactMessages()

  return (
    <div className="w-full" data-testid="contacts-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl-semi">Phản hồi từ NoelHouse</h1>
          <p className="text-base-regular text-ui-fg-subtle">
            Theo dõi các bưu thiếp bạn đã gửi và nội dung phản hồi từ đội ngũ chăm sóc khách hàng.
          </p>
        </div>

        <LocalizedClientLink
          href="/contact"
          className="text-small-semi text-[#7A0B1D] underline w-fit"
        >
          Gửi lời nhắn mới
        </LocalizedClientLink>
      </div>

      {contactMessages.length > 0 ? (
        <ul className="flex flex-col gap-y-4">
          {contactMessages.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-[#0F2E24]/15 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-ui-fg-subtle">
                  Gửi ngày {new Date(item.created_at).toLocaleString("vi-VN")}
                </span>
                {item.status === "replied" ? (
                  <span className="rounded-full bg-[#0F2E24]/15 px-3 py-0.5 text-xs font-semibold text-[#0F2E24]">
                    Admin đã phản hồi
                  </span>
                ) : (
                  <span className="rounded-full bg-[#DFBA73]/30 px-3 py-0.5 text-xs font-semibold text-[#5C061C]">
                    Đang chờ phản hồi
                  </span>
                )}
              </div>

              <p className="text-sm text-neutral-800 whitespace-pre-line">
                <span className="font-semibold">Bạn đã nhắn: </span>
                {item.message}
              </p>

              {item.status === "replied" && item.admin_reply && (
                <div className="rounded-lg bg-[#F4EBD7] border-l-4 border-[#7A0B1D] p-3.5 text-sm text-[#3b1d14]">
                  <p className="font-semibold text-[#7A0B1D] text-xs uppercase tracking-wider mb-1">
                    Phản hồi từ NoelHouse
                    {item.replied_at
                      ? ` • ${new Date(item.replied_at).toLocaleString("vi-VN")}`
                      : ""}
                  </p>
                  <p className="whitespace-pre-line leading-relaxed">
                    {item.admin_reply}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 text-sm text-ui-fg-subtle">
          Bạn chưa gửi lời nhắn liên hệ nào.
        </div>
      )}
    </div>
  )
}