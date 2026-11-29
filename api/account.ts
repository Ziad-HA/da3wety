import { isDateTooFar } from "../src/config.js"
import { authenticatedUser } from "./_lib/auth.js"
import { db, dbReady, eq, type InviteRow, type OrderRow, type RsvpRow } from "./_lib/db.js"
import { expiresAt } from "./_lib/expiry.js"
import { body, clientIp, limited, send, type Req, type Res } from "./_lib/http.js"

type OwnedOrder = OrderRow & { user_id: string | null }

export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  const user = await authenticatedUser(req)
  if (!user) return send(res, 401, { error: "unauthorized" })

  try {
    if (req.method === "GET") return await listOrders(req, res, user.id)
    if (req.method === "POST") return await claimOrder(req, res, user.id)
    if (req.method === "PATCH") return await updateInvite(req, res, user.id)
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

async function updateInvite(req: Req, res: Res, userId: string) {
  if (limited(`invite-edit:${clientIp(req)}`, 30, 3600_000)) return send(res, 429, { error: "slow_down" })
  const b = body(req)
  const inviteId = String(b.inviteId ?? "")
  const date = String(b.date ?? "")
  const parsedDate = Date.parse(`${date}T00:00:00Z`)
  if (!/^[a-z0-9]{6,12}$/.test(inviteId) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsedDate) || new Date(parsedDate).toISOString().slice(0, 10) !== date) {
    return send(res, 400, { error: "bad_request" })
  }
  if (isDateTooFar(date)) return send(res, 400, { error: "date_too_far" })

  const inviteRows = await db<InviteRow[]>(`invites?id=${eq(inviteId)}&select=*`)
  const invite = inviteRows[0]
  if (!invite) return send(res, 404, { error: "not_found" })
  const orders = await db<OwnedOrder[]>(`orders?id=${eq(invite.order_id)}&user_id=${eq(userId)}&select=*`)
  const order = orders[0]
  if (!order) return send(res, 404, { error: "not_found" })
  if (order.status === "rejected") return send(res, 409, { error: "order_rejected" })

  const current = invite.draft && typeof invite.draft === "object" && !Array.isArray(invite.draft)
    ? invite.draft as Record<string, unknown>
    : {}
  const nextDraft = { ...current, date }
  await db(`invites?id=${eq(inviteId)}&order_id=${eq(order.id)}`, {
    method: "PATCH",
    body: { draft: nextDraft },
    prefer: "return=minimal",
  })

  if (order.status === "paid") {
    const nextExpiry = expiresAt(new Date(order.paid_at ?? order.created_at), [date])
    const keepUntil = order.expires_at && Date.parse(order.expires_at) > Date.parse(nextExpiry)
      ? order.expires_at
      : nextExpiry
    if (keepUntil !== order.expires_at) {
      await db(`orders?id=${eq(order.id)}&user_id=${eq(userId)}`, {
        method: "PATCH",
        body: { expires_at: keepUntil },
        prefer: "return=minimal",
      })
    }
  }
  return send(res, 200, { ok: true, date })
}
