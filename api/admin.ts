import { db, dbReady, eq, type InviteRow, type OrderRow } from "./_lib/db.js"

async function receiptUrl(path: string): Promise<string | null> {
  const base=(process.env.SUPABASE_URL??"").replace(/\/+$/,"")
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY??process.env.SUPABASE_SECRET_KEY??process.env.SUPABASE_SERVICE_KEY??""
  if(!base||!key)return null
  const headers:Record<string,string>={apikey:key,"Content-Type":"application/json",...(key.startsWith("sb_secret_")?{}:{Authorization:`Bearer ${key}`})}
  const response=await fetch(`${base}/storage/v1/object/sign/payment-receipts/${path.split("/").map(encodeURIComponent).join("/")}`,{method:"POST",headers,body:JSON.stringify({expiresIn:3600})})
  const data=await response.json().catch(()=>({})) as {signedURL?:string}
  if(!response.ok||!data.signedURL)return null
  return /^https?:\/\//i.test(data.signedURL)?data.signedURL:`${base}/storage/v1${data.signedURL.startsWith("/")?"":"/"}${data.signedURL}`
}
import { expiresAt } from "./_lib/expiry.js"
import { body, clientIp, header, limited, safeEqual, send, type Req, type Res } from "./_lib/http.js"

/** لوحة الإدارة: مراجعة التحويلات اليدوية. محمية بمفتاح ADMIN_KEY في إعدادات Vercel. */
export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  const key = process.env.ADMIN_KEY ?? ""
  if (limited(`admin:${clientIp(req)}`, 60, 600_000)) return send(res, 429, { error: "slow_down" })
  if (key.length < 12 || !safeEqual(header(req, "x-admin-key"), key)) return send(res, 401, { error: "unauthorized" })
  try {
    if (req.method === "GET") {
      const orders = await db<OrderRow[]>("orders?select=*&order=created_at.desc&limit=100")
      const ids = orders.map((o) => o.id)
      const invites = ids.length ? await db<InviteRow[]>(`invites?order_id=in.(${ids.join(",")})&select=id,order_id,draft`) : []
      return send(res, 200, {
        orders: await Promise.all(orders.map(async (o) => ({
          id: o.id, ownerToken: o.owner_token, packageId: o.package_id, amount: o.amount, method: o.method, status: o.status, refNo: o.ref_no, createdAt: o.created_at, paidAt: o.paid_at,
          receiptUrl: o.payment_receipt_path ? await receiptUrl(o.payment_receipt_path) : null,
          invites: invites.filter((i) => i.order_id === o.id).map((i) => ({ id: i.id, draft: i.draft })),
        }))),
      })
    }
    if (req.method === "POST") {
      const b = body(req)
      const id = String(b.orderId ?? "")
      const action = String(b.action ?? "")
      if (!["approve", "reject"].includes(action) || !id) return send(res, 400, { error: "bad_request" })
      const current = await db<OrderRow[]>(`orders?id=${eq(id)}&select=id,status`)
      if (!current.length) return send(res, 404, { error: "not_found" })
      if (current[0].status !== "pending") return send(res, 409, { error: "order_not_pending" })
      const now = new Date()
      const drafts = await db<InviteRow[]>(`invites?order_id=${eq(id)}&select=draft`)
      const patch = action === "approve"
        ? { status: "paid", paid_at: now.toISOString(), expires_at: expiresAt(now, drafts.map((i) => (i.draft as { date?: unknown } | null)?.date)) }
        : { status: "rejected" }
      const rows = await db<OrderRow[]>(`orders?id=${eq(id)}&status=eq.pending`, { method: "PATCH", body: patch })
      if (!rows.length) return send(res, 409, { error: "order_not_pending" })
      return rows.length ? send(res, 200, { ok: true, status: rows[0].status }) : send(res, 404, { error: "not_found" })
    }
    return send(res, 405, { error: "method" })
  } catch (error) {
    console.error("admin", error)
    return send(res, 500, { error: "server" })
  }
}
