"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"

export type CustomerContactMessage = {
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

export async function submitContactMessage(payload: {
  name: string
  email: string
  phone?: string
  message: string
  customer_id?: string | null
}) {
  const headers = await getAuthHeaders()

  return sdk.client.fetch<{ contact: CustomerContactMessage }>("/store/contact", {
    method: "POST",
    body: payload,
    headers,
  })
}

export async function listMyContactMessages(): Promise<CustomerContactMessage[]> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) {
    return []
  }

  try {
    const res = await sdk.client.fetch<{ contacts: CustomerContactMessage[] }>(
      "/store/customers/me/contacts",
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    )
    return res.contacts || []
  } catch {
    return []
  }
}