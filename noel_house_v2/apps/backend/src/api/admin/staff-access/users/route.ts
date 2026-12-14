import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { STAFF_ACCESS_MODULE } from "../../../../modules/staff-access"
import StaffAccessModuleService from "../../../../modules/staff-access/service"
import { ROLES, RoleType } from "../../../../modules/staff-access/constants"

// Lấy danh sách toàn bộ nhân sự và vai trò
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const userModuleService = req.scope.resolve(Modules.USER)
  const staffAccessService: StaffAccessModuleService = req.scope.resolve(
    STAFF_ACCESS_MODULE
  )

  const users = await userModuleService.listUsers({})
  const userRoles = await staffAccessService.listUserRoles({})

  const roleMap = new Map(userRoles.map((r: any) => [r.user_id, r]))

  const result = users.map((u) => {
    const roleRecord: any = roleMap.get(u.id)
    return {
      id: u.id,
      email: u.email,
      first_name: u.first_name || "",
      last_name: u.last_name || "",
      role: (roleRecord?.role || ROLES.SUPER_ADMIN) as RoleType,
      is_active: roleRecord ? Boolean(roleRecord.is_active) : true,
      created_at: u.created_at,
    }
  })

  return res.json({ users: result })
}

// Tạo tài khoản nhân sự mới (User + Auth Identity + Role)
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { email, password, first_name, last_name, role } = req.body as {
    email?: string
    password?: string
    first_name?: string
    last_name?: string
    role?: RoleType
  }

  if (!email || !password || !role) {
    return res.status(400).json({
      message: "Vui lòng nhập đầy đủ email, mật khẩu và vai trò.",
    })
  }

  if (!Object.values(ROLES).includes(role)) {
    return res.status(400).json({ message: "Vai trò không hợp lệ." })
  }

  const userModuleService = req.scope.resolve(Modules.USER)
  const authModuleService = req.scope.resolve(Modules.AUTH)
  const staffAccessService: StaffAccessModuleService = req.scope.resolve(
    STAFF_ACCESS_MODULE
  )

  const existingUsers = await userModuleService.listUsers({ email })
  if (existingUsers.length > 0) {
    return res.status(400).json({ message: "Email này đã được sử dụng." })
  }

  const user = await userModuleService.createUsers({
    email,
    first_name: first_name || "",
    last_name: last_name || "",
  })

  const authResult = await authModuleService.register("emailpass", {
    body: {
      email,
      password,
    },
  })

  if (!authResult.success || !authResult.authIdentity) {
    await userModuleService.deleteUsers([user.id])
    return res.status(400).json({
      message: authResult.error || "Không thể tạo thông tin đăng nhập.",
    })
  }

  await authModuleService.updateAuthIdentities({
    id: authResult.authIdentity.id,
    app_metadata: {
      user_id: user.id,
    },
  })

  await staffAccessService.createUserRoles({
    user_id: user.id,
    role,
    is_active: true,
  })

  return res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role,
      is_active: true,
    },
  })
}