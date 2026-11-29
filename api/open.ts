import { db, dbReady, eq, type InviteRow, type OrderRow } from "./_lib/db.js"
import { body, clientIp, limited, send, type Req, type Res } from "./_lib/http.js"

/** تسجيل زيارة للدعوة بدون تخزين IP أو بيانات تعريف الزائر. */
export default async function handler(req: Req, res: Res) {
  if (req.method !== "POST") return send(res, 405, { error: "method" })
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  if (limited(`open:${clientIp(req)}`, 120, 60 * 60_000)) return send(res, 429, { error: "slow_down" })

  try {
    const id = String(body(req).inviteId ?? "")
    if (!/^[a-z0-9]{6,12}$/.test(id)) return send(res, 400, { error: "bad_invite" })
    const invites = await db<InviteRow[]>(`invites?id=${eq(id)}&select=id,order_id`)
    const invite = invites[0]
    if (!invite) return send(res, 404, { error: "not_found" })
    const orders = await db<OrderRow[]>(`orders?id=${eq(invite.order_id)}&select=status,expires_at`)
    const order = orders[0]
    if (order?.status !== "paid" || !order.expires_at || Date.parse(order.expires_at) <= Date.now()) {
      return send(res, 410, { error: "inactive" })
    }
    await db("invite_opens", { method: "POST", body: { invite_id: id }, prefer: "return=minimal" })
    return send(res, 201, { ok: true })
  } catch (error) {
    console.error("open", error)
    return send(res, 500, { error: "server" })
  }
}
