import { defineRouteConfig } from "@medusajs/admin-sdk"
import { toast } from "@medusajs/ui"
import React, { useEffect, useState } from "react"

type StaffUser = {
  id: string
  email: string
  first_name: string
  last_name: string
  role: "super_admin" | "admin" | "staff"
  is_active: boolean
}

const ROLE_LABELS: Record<StaffUser["role"], string> = {
  super_admin: "Super Admin",
  admin: "Admin (Vận hành & Thống kê)",
  staff: "Staff (Kho & Xử lý)",
}

const KeyAccessIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="7.5" cy="15.5" r="4.5" />
    <path d="m21 2-9.6 9.6" />
    <path d="m15.5 7.5 3 3L22 7l-3-3" />
  </svg>
)

const StaffAccessPage = () => {
  const [myRole, setMyRole] = useState<string | null>(null)
  const [users, setUsers] = useState<StaffUser[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [role, setRole] = useState<"admin" | "staff">("staff")

  const loadData = async () => {
    setLoading(true)
    try {
      const meRes = await fetch("/admin/staff-access/me", {
        credentials: "include",
      })
      if (!meRes.ok) {
        setMyRole(null)
        return
      }
      const meData = await meRes.json()

      if (meData.is_active === false) {
        await fetch("/auth/user/emailpass", {
          method: "DELETE",
          credentials: "include",
        }).catch(() => null)
        toast.error("Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Super Admin.")
        window.location.href = "/app/login"
        return
      }

      setMyRole(meData.role)

      if (meData.role === "super_admin") {
        const usersRes = await fetch("/admin/staff-access/users", {
          credentials: "include",
        })
        if (usersRes.ok) {
          const usersData = await usersRes.json()
          setUsers(usersData.users || [])
        }
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch("/admin/staff-access/users", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          first_name: firstName,
          last_name: lastName,
          role,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.message || "Tạo tài khoản thất bại")
        return
      }
      toast.success("Đã tạo tài khoản nhân sự thành công")
      setEmail("")
      setPassword("")
      setFirstName("")
      setLastName("")
      setRole("staff")
      await loadData()
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateUser = async (
    userId: string,
    updates: { role?: StaffUser["role"]; is_active?: boolean }
  ) => {
    const res = await fetch(`/admin/staff-access/users/${userId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    })
    const data = await res.json()
    if (!res.ok) {
      toast.error(data.message || "Cập nhật thất bại")
      return
    }
    toast.success("Đã cập nhật phân quyền")
    await loadData()
  }

  if (loading) {
    return (
      <div className="p-6 text-sm text-ui-fg-subtle">
        Đang tải thông tin phân quyền...
      </div>
    )
  }

  if (myRole !== "super_admin") {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold">Truy cập bị hạn chế</h1>
        <p className="mt-2 text-sm text-ui-fg-subtle">
          Chỉ Super Admin mới có quyền truy cập trang Quản lý nhân sự &amp; phân
          quyền.
        </p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="font-sans font-medium h1-core text-ui-fg-base">
          Quản lý nhân sự &amp; Phân quyền
        </h1>
        <p className="mt-1 text-sm text-ui-fg-subtle">
          Tạo tài khoản quản trị, gán vai trò Admin/Staff và quản lý trạng thái
          hoạt động.
        </p>
      </div>

      <form
        onSubmit={handleCreateUser}
        className="border border-ui-border-base rounded-lg p-5 space-y-4 bg-ui-bg-subtle"
      >
        <h2 className="text-base font-medium">Thêm tài khoản nhân sự mới</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nhanvien@noelhouse.vn"
              className="w-full rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Mật khẩu *</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 8 ký tự"
              className="w-full rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Họ</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Nguyễn"
              className="w-full rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Tên</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="An"
              className="w-full rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Vai trò *</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "staff")}
              className="w-full rounded-md border border-ui-border-base bg-ui-bg-field px-3 py-1.5 text-sm"
            >
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-ui-button-inverted px-4 py-1.5 text-sm font-medium text-ui-fg-on-inverted hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Đang tạo..." : "Tạo tài khoản"}
          </button>
        </div>
      </form>

      <div className="border border-ui-border-base rounded-lg overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-ui-border-base bg-ui-bg-subtle">
            <tr>
              <th className="py-3 px-4 font-medium">Nhân sự</th>
              <th className="py-3 px-4 font-medium">Email</th>
              <th className="py-3 px-4 font-medium">Vai trò</th>
              <th className="py-3 px-4 font-medium">Trạng thái</th>
              <th className="py-3 px-4 font-medium text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ui-border-base">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 px-4">
                  {[u.first_name, u.last_name].filter(Boolean).join(" ") || "—"}
                </td>
                <td className="py-3 px-4">{u.email}</td>
                <td className="py-3 px-4">
                  {u.role === "super_admin" ? (
                    <span className="inline-block rounded-full bg-purple-100 text-purple-800 px-2.5 py-0.5 text-xs font-medium">
                      {ROLE_LABELS.super_admin}
                    </span>
                  ) : (
                    <select
                      value={u.role}
                      onChange={(e) =>
                        handleUpdateUser(u.id, {
                          role: e.target.value as StaffUser["role"],
                        })
                      }
                      className="rounded-md border border-ui-border-base bg-ui-bg-field px-2.5 py-1 text-sm"
                    >
                      <option value="admin">Admin</option>
                      <option value="staff">Staff</option>
                    </select>
                  )}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      u.is_active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {u.is_active ? "Đang hoạt động" : "Đã khóa"}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  {u.role !== "super_admin" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateUser(u.id, { is_active: !u.is_active })
                      }
                      className="rounded-md border border-ui-border-base bg-ui-bg-base px-3 py-1 text-xs font-medium hover:bg-ui-bg-base-hover"
                    >
                      {u.is_active ? "Khóa tài khoản" : "Mở khóa"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Nhân sự & Phân quyền",
  icon: KeyAccessIcon,
})

export default StaffAccessPage