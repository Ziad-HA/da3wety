import { db, dbReady, eq, type OrderRow } from "./_lib/db.js"
import { body, header, limited, send, type Req, type Res } from "./_lib/http.js"

const supabaseUrl = () => (process.env.SUPABASE_URL ?? "").replace(/\\/+$/, "")
const anonKey = () => process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY ?? ""

async function authenticatedUser(req: Req): Promise<{ id: string } | null> {
  const authorization = header(req, "authorization")
  const token = authorization.match(/^Bearer\\s+(.+)$/i)?.[1]
  if (!token || !supabaseUrl() || !anonKey()) return null
  const response = await fetch(`${supabaseUrl()}/auth/v1/user`, {
    headers: { apikey: anonKey(), Authorization: `Bearer ${token}` },
  })
  if (!response.ok) return null
  const user = await response.json() as { id?: string }
  return typeof user.id === "string" ? { id: user.id } : null
}

export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  if (req.method !== "GET" && req.method !== "POST") return send(res, 405, { error: "method" })
  try {
    const user = await authenticatedUser(req)
    if (!user) return send(res, 401, { error: "auth_required" })
    if (limited(`account:${user.id}`, 30, 3600_000)) return send(res, 429, { error: "slow_down" })

    if (req.method === "POST") {
      const token = String(body(req).ownerToken ?? "")
      if (token.length < 20 || token.length > 200) return send(res, 400, { error: "bad_token" })
      const orders = await db<Pick<OrderRow, "id">[] & { user_id?: string | null }[]>(`orders?owner_token=${eq(token)}&select=id,user_id`)
      const order = orders[0]
      if (!order) return send(res, 404, { error: "order_not_found" })
      if (order.user_id && order.user_id !== user.id) return send(res, 409, { error: "already_linked" })
      if (!order.user_id) {
        await db(`orders?id=${eq(order.id)}&user_id=is.null`, {
          method: "PATCH",
          body: { user_id: user.id },
          prefer: "return=minimal",
        })
        const check = await db<{ user_id: string | null }[]>(`orders?id=${eq(order.id)}&select=user_id`)
        if (check[0]?.user_id !== user.id) return send(res, 409, { error: "already_linked" })
      }
      return send(res, 200, { ok: true, orderId: order.id })
    }

    const orders = await db<Array<{ id: string; owner_token: string; package_id: string; status: string; created_at: string; amount: number; quantity: number }>>(
      `orders?user_id=eq.${encodeURIComponent(user.id)}&select=id,owner_token,package_id,status,created_at,amount,quantity&order=created_at.desc`,
    )
    return send(res, 200, { orders })
  } catch (error) {
    console.error("account", error)
    return send(res, 500, { error: "server" })
  }
}
