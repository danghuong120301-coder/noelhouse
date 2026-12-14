import fs from "fs"
import path from "path"
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".csv": "text/csv; charset=utf-8",
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const { filename } = req.params as { filename: string }

  // Chặn path traversal kiểu ../
  const safeName = path.basename(filename || "")
  if (!safeName || safeName !== filename) {
    return res.status(400).json({ message: "Invalid filename" })
  }

  // Khi chạy ở thư mục gốc backend thì có ./static, khi chạy trong .medusa/server thì có ./static hoặc ../../static
  const candidatePaths = [
    path.resolve(process.cwd(), "static", safeName),
    path.resolve(process.cwd(), ".medusa/server/static", safeName),
    path.resolve(process.cwd(), "../../static", safeName),
  ]

  const filePath = candidatePaths.find((p) => fs.existsSync(p) && fs.statSync(p).isFile())

  if (!filePath) {
    return res.status(404).json({ message: "File not found" })
  }

  const ext = path.extname(safeName).toLowerCase()
  const contentType = MIME_TYPES[ext] || "application/octet-stream"

  res.setHeader("Content-Type", contentType)
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable")
  return fs.createReadStream(filePath).pipe(res)
}