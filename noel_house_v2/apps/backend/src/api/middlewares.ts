import {
  configureStoreSearch,
  defineMiddlewares,
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { STAFF_ACCESS_MODULE } from "../modules/staff-access"
import StaffAccessModuleService from "../modules/staff-access/service"
import { PERMISSIONS, PermissionType } from "../modules/staff-access/constants"

// Chặn đăng nhập ngay tại POST /auth/user/emailpass nếu tài khoản đã bị khóa
const blockLockedUserLogin = async (
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) => {
  try {
    const email = String((req.body as any)?.email || "")
      .trim()
      .toLowerCase()

    if (!email) {
      return next()
    }

    const userModuleService = req.scope.resolve(Modules.USER)
    const staffAccessService: StaffAccessModuleService = req.scope.resolve(
      STAFF_ACCESS_MODULE
    )

    const users = await userModuleService.listUsers({ email })
    if (users.length > 0) {
      const access = await staffAccessService.getUserAccess(users[0].id)
      if (access && access.is_active === false) {
        return res.status(403).json({
          message: "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Super Admin.",
        })
      }
    }
  } catch {
    // Bỏ qua nếu chưa có bản ghi phân quyền
  }

  return next()
}

// Chặn toàn bộ API /admin/* nếu tài khoản bị khóa giữa chừng
const blockLockedAdminSession = async (
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) => {
  const userId = (req as any).auth_context?.actor_id
  if (!userId) {
    return next()
  }

  try {
    const staffAccessService: StaffAccessModuleService = req.scope.resolve(
      STAFF_ACCESS_MODULE
    )
    const access = await staffAccessService.getUserAccess(userId)
    if (access && access.is_active === false) {
      return res.status(403).json({
        message: "Tài khoản của bạn đã bị vô hiệu hóa.",
      })
    }
  } catch {
    // Bỏ qua nếu chưa có bản ghi phân quyền
  }

  return next()
}

// Hàm tạo guard kiểm tra quyền cho từng nhóm route Admin
const requirePermission = (permission?: PermissionType) => {
  return async (
    req: MedusaRequest,
    res: MedusaResponse,
    next: MedusaNextFunction
  ) => {
    const userId = (req as any).auth_context?.actor_id

    if (!userId) {
      return res.status(401).json({ message: "Chưa đăng nhập quản trị." })
    }

    const staffAccessService: StaffAccessModuleService = req.scope.resolve(
      STAFF_ACCESS_MODULE
    )

    const access = await staffAccessService.getUserAccess(userId)

    if (!access.is_active) {
      return res.status(403).json({
        message: "Tài khoản của bạn đã bị vô hiệu hóa.",
      })
    }

    if (permission && !access.permissions.includes(permission)) {
      return res.status(403).json({
        message: `Bạn không có quyền thực hiện thao tác này (${permission}).`,
      })
    }

    ;(req as any).userAccess = access

    return next()
  }
}

export default defineMiddlewares({
  routes: [
    // Route tìm kiếm storefront có sẵn
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },

    // Chặn tài khoản bị khóa ngay khi đăng nhập Admin
    {
      method: ["POST"],
      matcher: "/auth/user/emailpass",
      middlewares: [blockLockedUserLogin],
    },

    // Chặn mọi request Admin nếu tài khoản bị khóa giữa chừng
    {
      matcher: "/admin/*",
      middlewares: [blockLockedAdminSession],
    },

    // 1. Kiểm tra tài khoản còn hoạt động cho tất cả custom admin routes
    {
      matcher: "/admin/staff-access*",
      middlewares: [requirePermission()],
    },
    // 2. Chỉ Super Admin mới được quản lý nhân sự & phân quyền
    {
      matcher: "/admin/staff-access/users*",
      middlewares: [requirePermission(PERMISSIONS.USERS_MANAGE)],
    },
    // 3. Chặn Staff tạo / sửa / xóa sản phẩm ở cấp API mặc định của Medusa
    {
      matcher: "/admin/products*",
      method: ["POST", "DELETE"],
      middlewares: [requirePermission(PERMISSIONS.PRODUCTS_CREATE)],
    },
    // 4. Chặn Staff cập nhật / xử lý đơn hàng
    {
      matcher: "/admin/orders*",
      method: ["POST", "DELETE"],
      middlewares: [requirePermission(PERMISSIONS.ORDERS_UPDATE)],
    },
    // 5. Chặn Staff chỉnh sửa khuyến mãi / danh mục
    {
      matcher: "/admin/promotions*",
      method: ["POST", "DELETE"],
      middlewares: [requirePermission(PERMISSIONS.PROMOTIONS_MANAGE)],
    },
    {
      matcher: "/admin/product-categories*",
      method: ["POST", "DELETE"],
      middlewares: [requirePermission(PERMISSIONS.CATEGORIES_MANAGE)],
    },
  ],
})