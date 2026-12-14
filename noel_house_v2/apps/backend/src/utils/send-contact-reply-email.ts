type SendReplyEmailInput = {
  to: string
  customerName: string
  originalMessage: string
  replyContent: string
}

export async function sendContactReplyEmail({
  to,
  customerName,
  originalMessage,
  replyContent,
}: SendReplyEmailInput): Promise<{ sent: boolean; reason?: string }> {
  console.log("[NoelHouse Mock Email Reply]", {
    to,
    customerName,
    originalMessage,
    replyContent,
    sentAt: new Date().toISOString(),
  })

  return {
    sent: false,
    reason: `Đã ghi nhận phản hồi tới tài khoản ${to} (chế độ giả lập đồ án)`,
  }
}