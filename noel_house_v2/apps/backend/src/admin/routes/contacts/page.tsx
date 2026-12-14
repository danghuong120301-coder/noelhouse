import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ChatBubbleLeftRight } from "@medusajs/icons"
import {
  Badge,
  Button,
  Container,
  Heading,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useEffect, useState } from "react"

type ContactItem = {
  id: string
  customer_id: string | null
  name: string
  email: string
  phone: string | null
  message: string
  status: "pending" | "replied"
  admin_reply: string | null
  replied_at: string | null
  created_at: string
}

const ContactsAdminPage = () => {
  const [contacts, setContacts] = useState<ContactItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "pending" | "replied">("all")
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [submittingId, setSubmittingId] = useState<string | null>(null)

  const fetchContacts = async () => {
    setLoading(true)
    try {
      const res = await fetch("/admin/contacts", {
        credentials: "include",
      })
      const data = await res.json()
      const list: ContactItem[] = data.contacts || []
      setContacts(list)
      const drafts: Record<string, string> = {}
      list.forEach((c) => {
        drafts[c.id] = c.admin_reply || ""
      })
      setReplyDrafts(drafts)
    } catch {
      toast.error("Không tải được danh sách liên hệ.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchContacts()
  }, [])

  const handleSendReply = async (id: string) => {
    const replyText = (replyDrafts[id] || "").trim()
    if (!replyText) {
      toast.error("Vui lòng nhập nội dung phản hồi.")
      return
    }

    setSubmittingId(id)
    try {
      const res = await fetch(`/admin/contacts/${id}/reply`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reply: replyText }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.message || "Gửi phản hồi thất bại.")
        return
      }

      if (data.email_sent) {
        toast.success("Đã lưu phản hồi và gửi email tới khách hàng!")
      } else {
        toast.warning(
          `Đã lưu phản hồi lên hồ sơ khách hàng (Email chưa gửi: ${data.email_note || "chưa cấu hình SMTP"}).`
        )
      }

      await fetchContacts()
    } catch {
      toast.error("Có lỗi xảy ra khi gửi phản hồi.")
    } finally {
      setSubmittingId(null)
    }
  }

  const filteredContacts = contacts.filter((c) =>
    filter === "all" ? true : c.status === filter
  )

  return (
    <Container className="divide-y p-0">
      <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Heading level="h1">Yêu cầu liên hệ từ khách hàng</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Xem lời nhắn từ trang Liên hệ, gửi phản hồi qua email và đồng bộ lên hồ sơ khách hàng.
          </Text>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="small"
            variant={filter === "all" ? "primary" : "secondary"}
            onClick={() => setFilter("all")}
          >
            Tất cả ({contacts.length})
          </Button>
          <Button
            size="small"
            variant={filter === "pending" ? "primary" : "secondary"}
            onClick={() => setFilter("pending")}
          >
            Chờ phản hồi ({contacts.filter((c) => c.status === "pending").length})
          </Button>
          <Button
            size="small"
            variant={filter === "replied" ? "primary" : "secondary"}
            onClick={() => setFilter("replied")}
          >
            Đã trả lời ({contacts.filter((c) => c.status === "replied").length})
          </Button>
        </div>
      </div>

      <div className="divide-y">
        {loading ? (
          <div className="p-6 text-sm text-ui-fg-subtle">Đang tải dữ liệu...</div>
        ) : filteredContacts.length === 0 ? (
          <div className="p-6 text-sm text-ui-fg-subtle">
            Chưa có lời nhắn liên hệ nào trong mục này.
          </div>
        ) : (
          filteredContacts.map((item) => (
            <div key={item.id} className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Text weight="plus" size="base">
                      {item.name}
                    </Text>
                    <Badge color={item.status === "replied" ? "green" : "orange"}>
                      {item.status === "replied" ? "Đã phản hồi" : "Chờ phản hồi"}
                    </Badge>
                  </div>
                  <Text size="small" className="text-ui-fg-subtle">
                    Email: <strong>{item.email}</strong>
                    {item.phone ? ` • SĐT: ${item.phone}` : ""} • Gửi lúc:{" "}
                    {new Date(item.created_at).toLocaleString("vi-VN")}
                  </Text>
                </div>
              </div>

              <div className="rounded-lg bg-ui-bg-subtle p-4 border border-ui-border-base">
                <Text size="xsmall" weight="plus" className="uppercase text-ui-fg-muted mb-1">
                  Nội dung khách nhắn:
                </Text>
                <Text size="small" className="whitespace-pre-line">
                  {item.message}
                </Text>
              </div>

              <div className="space-y-2">
                <Text size="xsmall" weight="plus" className="uppercase text-ui-fg-muted">
                  Phản hồi của Admin:
                </Text>
                <Textarea
                  rows={3}
                  placeholder="Nhập nội dung trả lời khách hàng..."
                  value={replyDrafts[item.id] ?? ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [item.id]: e.target.value,
                    }))
                  }
                />
                <div className="flex items-center justify-between">
                  <Text size="xsmall" className="text-ui-fg-subtle">
                    {item.replied_at
                      ? `Đã phản hồi lần cuối: ${new Date(item.replied_at).toLocaleString("vi-VN")}`
                      : "Chưa gửi phản hồi nào"}
                  </Text>
                  <Button
                    size="small"
                    isLoading={submittingId === item.id}
                    onClick={() => handleSendReply(item.id)}
                  >
                    {item.status === "replied" ? "Cập nhật & Gửi lại Email" : "Gửi phản hồi & Email"}
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Liên hệ khách hàng",
  icon: ChatBubbleLeftRight,
})

export default ContactsAdminPage