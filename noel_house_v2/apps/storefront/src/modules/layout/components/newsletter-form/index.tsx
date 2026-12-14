"use client"

import { useState, type FormEvent } from "react"

/**
 * Ô đăng ký nhận ưu đãi ở footer.
 * Hiện chỉ xác nhận phía client (chưa nối API). Khi có endpoint thì gọi trong
 * handleSubmit, phần giao diện không cần đổi.
 */
export default function NewsletterForm() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!email.trim()) return

    setSubmitted(true)
    setEmail("")
  }

  if (submitted) {
    return (
      <p className="mt-4 text-base text-[#DFBA73]">
        Cảm ơn bạn đã tin tưởng lựa chọn! Noel House sẽ gửi ưu đãi sớm nhất tới email của bạn.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
      <input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email của bạn"
        aria-label="Email đăng ký nhận ưu đãi"
        className="w-full rounded-full border border-[#DFBA73]/40 bg-transparent px-5 py-3 text-base text-[#DFBA73] placeholder:text-[#DFBA73]/50 outline-none transition-colors focus:border-[#DFBA73]"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-[#DFBA73] px-6 py-3 text-base font-semibold text-[#5C061C] transition-colors hover:bg-white"
      >
        Đăng ký
      </button>
    </form>
  )
}
