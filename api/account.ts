import { authenticatedUser } from "./_lib/auth.js"
import { viewCounts, db, dbReady, eq, type InviteRow, type OrderRow, type RsvpRow } from "./_lib/db.js"
import { body, clientIp, limited, send, type Req, type Res } from "./_lib/http.js"

type OwnedOrder = OrderRow & { user_id: string | null }

export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  const user = await authenticatedUser(req)
  if (!user) return send(res, 401, { error: "unauthorized" })

  try {
    if (req.method === "GET") return await listOrders(req, res, user.id)
    if (req.method === "POST") return await claimOrder(req, res, user.id)
    return send(res, 405, { error: "method" })
  } catch (error) {
    console.error("account", error)
    return send(res, 500, { error: "server" })
  }
}

async function listOrders(req: Req, res: Res, userId: string) {
  if (limited(`account:${clientIp(req)}`, 90, 3600_000)) return send(res, 429, { error: "slow_down" })
  const orders = await db<OwnedOrder[]>(`orders?user_id=${eq(userId)}&select=*&order=created_at.desc&limit=100`)
  if (!orders.length) return send(res, 200, { orders: [] })

  const orderIds = orders.map((order) => order.id)
  const invites = await db<InviteRow[]>(`invites?order_id=in.(${orderIds.join(",")})&select=*&order=created_at.asc`)
  const inviteIds = invites.map((invite) => invite.id)
  const rsvps = inviteIds.length
    ? await db<RsvpRow[]>(`rsvps?invite_id=in.(${inviteIds.join(",")})&select=*&order=created_at.desc&limit=2000`)
    : []
  const views = await viewCounts(inviteIds)

  return send(res, 200, {
    orders: orders.map((order) => {
      const orderInvites = invites.filter((invite) => invite.order_id === order.id)
      const expired = order.status === "paid" && (!order.expires_at || Date.parse(order.expires_at) <= Date.now())
      return {
        id: order.id,
        ownerToken: order.owner_token,
        packageId: order.package_id,
        quantity: order.quantity,
        amount: order.amount,
        status: expired ? "expired" : order.status,
        method: order.method,
        createdAt: order.created_at,
        paidAt: order.paid_at,
        expiresAt: order.expires_at,
        remaining: Math.max(0, order.quantity - orderInvites.length),
        invites: orderInvites.map((invite) => {
          const mine = rsvps.filter((rsvp) => rsvp.invite_id === invite.id)
          const attending = mine.filter((rsvp) => rsvp.attending)
          return {
            id: invite.id,
            draft: invite.draft,
            createdAt: invite.created_at,
            summary: {
              replies: mine.length,
              attending: attending.length,
              declined: mine.length - attending.length,
              guests: attending.reduce((total, rsvp) => total + rsvp.guests, 0),
              views: views.get(invite.id)?.views ?? 0,
              visitors: views.get(invite.id)?.visitors ?? 0,
            },
          }
        }),
      }
    }),
  })
}

async function claimOrder(req: Req, res: Res, userId: string) {
  if (limited(`claim:${clientIp(req)}`, 15, 3600_000)) return send(res, 429, { error: "slow_down" })
  const token = String(body(req).ownerToken ?? "").trim()
  if (token.length < 20 || token.length > 128) return send(res, 400, { error: "bad_token" })
  const orders = await db<OwnedOrder[]>(`orders?owner_token=${eq(token)}&select=id,user_id`)
  const order = orders[0]
  if (!order) return send(res, 404, { error: "not_found" })
  if (order.user_id && order.user_id !== userId) return send(res, 409, { error: "already_linked" })
  if (!order.user_id) {
    await db(`orders?id=${eq(order.id)}&user_id=is.null`, {
      method: "PATCH",
      body: { user_id: userId },
      prefer: "return=minimal",
    })
    const verify = await db<OwnedOrder[]>(`orders?id=${eq(order.id)}&select=id,user_id`)
    if (verify[0]?.user_id !== userId) return send(res, 409, { error: "already_linked" })
  }
  return send(res, 200, { ok: true, orderId: order.id })
}
