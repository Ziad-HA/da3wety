import { getPackage, isDateInPast, isDateTooFar, isWalletMethodAvailable } from "../src/config.js"
import { sanitizeDraft } from "../src/lib/sanitize.js"
import { viewCounts, db, dbReady, eq, type InviteRow, type OrderRow, type RsvpRow } from "./_lib/db.js"
import { authenticatedUser } from "./_lib/auth.js"
import { expiresAt } from "./_lib/expiry.js"
import { body, clientIp, header, limited, param, send, type Req, type Res } from "./_lib/http.js"
import { notifyOwner } from "./_lib/notify.js"
import { inviteId, orderId, ownerToken } from "./_lib/ids.js"


export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  try {
    if (req.method === "POST") return await create(req, res)
    if (req.method === "GET") return await dashboard(req, res)
    return send(res, 405, { error: "method" })
  } catch (error) {
    console.error("orders", error)
    return send(res, 500, { error: "server" })
  }
}

async function create(req: Req, res: Res) {
  if (limited(`order:${clientIp(req)}`, 12, 3600_000)) return send(res, 429, { error: "slow_down" })
  const authorization = header(req, "authorization")
  const user = authorization ? await authenticatedUser(req) : null
  if (authorization && !user) return send(res, 401, { error: "unauthorized" })
  const b = body(req)
  const draft = sanitizeDraft(b.draft)
  const method = String(b.method ?? "")
  if (!draft) return send(res, 400, { error: "bad_draft" })
  if (isDateInPast(draft.date)) return send(res, 400, { error: "date_in_past" })
  if (isDateTooFar(draft.date)) return send(res, 400, { error: "date_too_far" })
  if (String(b.packageId) !== "single") return send(res, 400, { error: "bad_package" })
  if (method !== "vodafone" && method !== "instapay") return send(res, 400, { error: "bad_method" })
  if (!isWalletMethodAvailable(method)) return send(res, 400, { error: "payment_method_unavailable" })
  // Temporary customer self-attestation; this does not verify that money arrived.
  const refNo = "customer-confirmed"

  const pkg = getPackage(String(b.packageId))
  const referralCode = String(b.referralCode ?? "").trim().toUpperCase()
  if (referralCode && !user) return send(res, 401, { error: "referral_login_required" })
  let partner: { id: string; user_id: string; promo_code: string } | null = null
  if (referralCode) {
    if (!/^[A-Z0-9]{5,20}$/.test(referralCode)) return send(res, 400, { error: "invalid_referral" })
    const matches = await db<Array<{ id: string; user_id: string; promo_code: string }>>(
      `partners?promo_code=${eq(referralCode)}&status=eq.approved&select=id,user_id,promo_code`,
    )
    if (!matches.length || (user && matches[0].user_id === user.id)) return send(res, 400, { error: "invalid_referral" })
    partner = matches[0]
  }
  const token = ownerToken()
  const requestedOrderId = String(b.orderId ?? "")
  const safeRequestedOrderId = /^DA3-\d{4,12}$/.test(requestedOrderId) ? requestedOrderId : ""
  type CreatedOrder = { order_id: string; owner_token: string; invite_id: string; status: string }
  let created: CreatedOrder | undefined

  // One database transaction creates both the pending order and its first invite.
  for (let attempt = 0; attempt < 4 && !created; attempt++) {
    const candidateOrderId = attempt === 0 && safeRequestedOrderId ? safeRequestedOrderId : orderId()
    const candidateInviteId = inviteId()
    try {
      const rows = await db<CreatedOrder[]>("rpc/create_order_with_invite", {
        method: "POST",
        body: {
          p_order_id: candidateOrderId,
          p_package_id: pkg.id,
          p_quantity: pkg.quantity,
          p_amount: pkg.price - (partner ? 50 : 0),
          p_method: method,
          p_ref_no: refNo,
          p_owner_token: token,
          p_user_id: user?.id ?? null,
          p_invite_id: candidateInviteId,
          p_draft: draft,
          p_partner_id: partner?.id ?? null,
          p_referral_code: partner?.promo_code ?? null,
          p_discount_amount: partner ? 50 : 0,
        },
      })
      created = rows[0]
    } catch (error) {
      if ((error as { status?: number }).status !== 409) throw error
    }
  }
  if (!created) return send(res, 500, { error: "server" })

  const now = new Date()
  const expiry = expiresAt(now, [draft.date])
  const activated = await db<OrderRow[]>(`orders?id=${eq(created.order_id)}&status=eq.pending`, {
    method: "PATCH",
    body: { status: "paid", paid_at: now.toISOString(), expires_at: expiry },
  })
  if (!activated.length) return send(res, 409, { error: "activation_failed" })

  await notifyOwner(`طلب اتفعّل بإقرار العميل (غير متحقق آليًا): ${created.order_id}\n${draft.groom} و${draft.bride}\n${pkg.name} — ${pkg.price - (partner ? 50 : 0)} ج\n${method}\nكود الشريك: ${partner?.promo_code ?? "بدون"}`)
  return send(res, 201, { orderId: created.order_id, ownerToken: created.owner_token, inviteId: created.invite_id, status: "paid" })
}

async function dashboard(req: Req, res: Res) {
  const token = param(req, "token")
  if (token.length < 20) return send(res, 400, { error: "bad_token" })
  if (limited(`dash:${clientIp(req)}`, 120, 3600_000)) return send(res, 429, { error: "slow_down" })
  const orders = await db<OrderRow[]>(`orders?owner_token=${eq(token)}&select=*`)
  const order = orders[0]
  if (!order) return send(res, 404, { error: "not_found" })

  const invites = await db<InviteRow[]>(`invites?order_id=${eq(order.id)}&select=*&order=created_at.asc`)
  let rsvps: RsvpRow[] = []
  if (invites.length) {
    rsvps = await db<RsvpRow[]>(`rsvps?invite_id=in.(${invites.map((i) => i.id).join(",")})&select=*&order=created_at.desc&limit=1000`)
  }
  const views = await viewCounts(invites.map((i) => i.id))
  return send(res, 200, {
    order: { id: order.id, packageId: order.package_id, quantity: order.quantity, amount: order.amount, status: order.status === "paid" && (!order.expires_at || Date.parse(order.expires_at) <= Date.now()) ? "expired" : order.status, method: order.method, createdAt: order.created_at, expiresAt: order.expires_at },
    remaining: Math.max(0, order.quantity - invites.length),
    invites: invites.map((invite) => {
      const mine = rsvps.filter((r) => r.invite_id === invite.id)
      const yes = mine.filter((r) => r.attending)
      return {
        id: invite.id,
        draft: invite.draft,
        createdAt: invite.created_at,
        summary: { replies: mine.length, attending: yes.length, declined: mine.length - yes.length, guests: yes.reduce((n, r) => n + r.guests, 0), views: views.get(invite.id)?.views ?? 0, visitors: views.get(invite.id)?.visitors ?? 0 },
        rsvps: mine.map((r) => ({ id: r.id, name: r.name, phone: r.phone ?? "", attending: r.attending, guests: r.guests, note: r.note, createdAt: r.created_at })),
      }
    }),
  })
}
