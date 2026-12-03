import type { InviteDraft } from "../types"

export type Health = { db: boolean; paymob: boolean }

export type Rsvp = { id: number; name: string; phone: string; attending: boolean; guests: number; note: string | null; createdAt: string }
export type DashboardInvite = {
  id: string
  draft: InviteDraft
  createdAt: string
  summary: { replies: number; attending: number; declined: number; guests: number; views?: number; visitors?: number }
  rsvps: Rsvp[]
}
export type AccountInvite = Omit<DashboardInvite, "rsvps">
export type AccountOrder = {
  id: string; ownerToken: string; packageId: string; quantity: number; amount: number
  status: "pending" | "paid" | "rejected" | "expired"; method: string
  createdAt: string; paidAt: string | null; expiresAt: string | null
  remaining: number; invites: AccountInvite[]
}
export type AccountData = { orders: AccountOrder[] }

export type Dashboard = {
  order: { id: string; packageId: string; quantity: number; amount: number; status: "pending" | "paid" | "rejected" | "expired"; method: string; createdAt: string; expiresAt: string | null }
  remaining: number
  invites: DashboardInvite[]
}
export type AdminOrder = {
  id: string; ownerToken: string; packageId: string; quantity: number; amount: number; method: string
  status: "pending" | "paid" | "rejected" | "expired"
  refNo: string | null; createdAt: string; paidAt: string | null; expiresAt: string | null
  partnerId?: string | null; referralCode?: string | null; discountAmount?: number
  invites: { id: string; draft: InviteDraft; revokedAt: string | null }[]
}

export type ApiResult<T> = { ok: boolean; status: number; data: T }

async function call<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      ...init,
      headers: { ...(init?.json !== undefined ? { "Content-Type": "application/json" } : {}), ...init?.headers },
      body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
    })
    const data = (await res.json().catch(() => ({}))) as T
    return { ok: res.ok, status: res.status, data }
  } catch {
    return { ok: false, status: 0, data: {} as T }
  }
}

let healthPromise: Promise<Health> | null = null
/** هل قاعدة البيانات والدفع الآلي متفعلين على السيرفر؟ (بنسأل مرة واحدة). */
export function getHealth(): Promise<Health> {
  healthPromise ??= call<Health>("/api/health").then((r) => (r.ok && typeof r.data.db === "boolean" ? r.data : { db: false, paymob: false }))
  return healthPromise
}

export const createOrder = (payload: { draft: InviteDraft; packageId: string; method: string; refNo?: string; orderId: string; referralCode?: string }, accessToken?: string) =>
  call<{ orderId: string; ownerToken: string; inviteId: string; status: string; error?: string }>("/api/orders", {
    method: "POST",
    json: payload,
    ...(accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {}),
  })

export const fetchAccount = (accessToken: string) =>
  call<AccountData>("/api/account", { headers: { Authorization: `Bearer ${accessToken}` } })

export const claimAccountOrder = (accessToken: string, ownerToken: string) =>
  call<{ ok?: boolean; orderId?: string; error?: string }>("/api/account", {
    method: "POST",
    json: { ownerToken },
    headers: { Authorization: `Bearer ${accessToken}` },
  })



export const fetchDashboard = (token: string) => call<Dashboard>(`/api/orders?token=${encodeURIComponent(token)}`)

export const addInvite = (token: string, draft: InviteDraft) =>
  call<{ inviteId: string; remaining: number; error?: string }>("/api/invites", { method: "POST", json: { token, draft } })

export const updateInvite = (token: string, inviteId: string, draft: InviteDraft) =>
  call<{ ok?: boolean; error?: string }>("/api/invites", { method: "PATCH", json: { token, inviteId, draft } })

export const fetchInvite = (id: string) =>
  call<{ status: "ready" | "pending" | "expired"; inviteId?: string; draft?: InviteDraft }>(`/api/invites?id=${encodeURIComponent(id)}`)

export const submitRsvp = (payload: { inviteId: string; name: string; phone: string; attending: boolean; guests: number; note: string }) =>
  call<{ ok?: boolean; error?: string }>("/api/rsvp", { method: "POST", json: payload })

export const startPayment = (token: string) =>
  call<{ url?: string; error?: string }>("/api/pay?action=create", { method: "POST", json: { token } })

export const adminList = (key: string) => call<{ orders: AdminOrder[] }>("/api/admin", { headers: { "x-admin-key": key } })
export const adminAct = (key: string, orderId: string, action: "approve" | "verify" | "reject" | "revoke_invite" | "restore_invite" | "delete_invite", inviteId?: string) =>
  call<{ ok?: boolean; status?: string; verified?: boolean; revoked?: boolean }>("/api/admin", { method: "POST", json: { orderId, action, inviteId }, headers: { "x-admin-key": key } })
