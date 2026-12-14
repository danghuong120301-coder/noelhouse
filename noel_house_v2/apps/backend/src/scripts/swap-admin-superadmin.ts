import { ExecArgs } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

async function updateUserAccount(
  userModuleService: any,
  authModuleService: any,
  params: {
    currentEmail: string
    newEmail: string
    firstName: string
    lastName: string
  }
) {
  const { currentEmail, newEmail, firstName, lastName } = params
  const users = await userModuleService.listUsers({ email: currentEmail })

  if (users.length === 0) {
    console.log(`Không tìm thấy user với email: ${currentEmail}`)
    return
  }

  const user = users[0]

  // 1. Cập nhật họ tên và email trong bảng user
  await userModuleService.updateUsers({
    id: user.id,
    email: newEmail,
    first_name: firstName,
    last_name: lastName,
  })

  // 2. Cập nhật email đăng nhập trong provider_identity (nếu có)
  const identities = await authModuleService.listProviderIdentities({
    entity_id: currentEmail,
    provider: "emailpass",
  })

  for (const identity of identities) {
    await authModuleService.updateProviderIdentities({
      id: identity.id,
      entity_id: newEmail,
    })
  }

  console.log(
    `OK: ${currentEmail} -> ${newEmail} (${firstName} ${lastName})`
  )
}

export default async function swapAdminAndSuperAdmin({ container }: ExecArgs) {
  const userModuleService = container.resolve(Modules.USER)
  const authModuleService = container.resolve(Modules.AUTH)

  // Dùng email tạm trung gian để tránh đụng ràng buộc unique khi đổi chéo 2 email
  const tempEmailForSuper = "temp_superadmin_swap@noelhouse.com"
  const currentSuperEmail = "admin@noelhouse.com"
  const currentAdminEmail = "superadmin@noelhouse.com"

  // Bước 1: Đưa tài khoản Super Admin hiện tại sang email tạm
  await updateUserAccount(userModuleService, authModuleService, {
    currentEmail: currentSuperEmail,
    newEmail: tempEmailForSuper,
    firstName: "Đặng Nguyễn",
    lastName: "Thúy Hương",
  })

  // Bước 2: Chuyển tài khoản Admin hiện tại về đúng tên Vũ Huy Hoàng & email admin@noelhouse.com
  await updateUserAccount(userModuleService, authModuleService, {
    currentEmail: currentAdminEmail,
    newEmail: "admin@noelhouse.com",
    firstName: "Vũ Huy",
    lastName: "Hoàng",
  })

  // Bước 3: Chuyển tài khoản Super Admin về đúng tên Đặng Nguyễn Thúy Hương & email superadmin@noelhouse.com
  await updateUserAccount(userModuleService, authModuleService, {
    currentEmail: tempEmailForSuper,
    newEmail: "superadmin@noelhouse.com",
    firstName: "Đặng Nguyễn",
    lastName: "Thúy Hương",
  })

  console.log("Hoàn tất đổi chéo tên & email cho Super Admin và Admin!")
}