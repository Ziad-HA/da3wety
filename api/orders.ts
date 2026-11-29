import { getPackage, isDateTooFar, isWalletMethodAvailable } from "../src/config.js"
import { sanitizeDraft } from "../src/lib/sanitize.js"
import { db, dbReady, eq, type InviteOpenRow, type InviteRow, type OrderRow, type RsvpRow } from "./_lib/db.js"
import { body, clientIp, limited, param, send, type Req, type Res } from "./_lib/http.js"
import { notifyOwner } from "./_lib/notify.js"
import { inviteId, orderId, ownerToken } from "./_lib/ids.js"

const PACKAGES = ["single", "basic", "plus", "premium"]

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
  const b = body(req)
  const draft = sanitizeDraft(b.draft)
  const method = String(b.method ?? "")
  if (!draft) return send(res, 400, { error: "bad_draft" })
  if (isDateTooFar(draft.date)) return send(res, 400, { error: "date_too_far" })
  if (!PACKAGES.includes(String(b.packageId))) return send(res, 400, { error: "bad_package" })
  if (method !== "vodafone" && method !== "instapay") return send(res, 400, { error: "bad_method" })
  if (!isWalletMethodAvailable(method)) return send(res, 400, { error: "payment_method_unavailable" })
  const refNo = String(b.refNo ?? "").replace(/[^\dA-Za-z-]/g, "").slice(0, 30)
  if (refNo.length < 4) return send(res, 400, { error: "bad_ref" })

  const pkg = getPackage(String(b.packageId))
  const token = ownerToken()
  let order: OrderRow | undefined
  for (let attempt = 0; attempt < 4 && !order; attempt++) {
    try {
      const rows = await db<OrderRow[]>("orders", {
        method: "POST",
        body: { id: orderId(), package_id: pkg.id, quantity: pkg.quantity, amount: pkg.price, method, ref_no: refNo || null, owner_token: token },
      })
      order = rows[0]
    } catch (error) {
      if ((error as { status?: number }).status !== 409) throw error // 409 = رقم الطلب اتكرر، نجرب تاني
    }
  }
  if (!order) return send(res, 500, { error: "server" })

  const id = inviteId()
  try {
    await db("invites", { method: "POST", body: { id, order_id: order.id, draft }, prefer: "return=minimal" })
  } catch (error) {
    // Compensate for a partial order create so the customer is not left with an orphan pending order.
    try { await db(`orders?id=${eq(order.id)}`, { method: "DELETE", prefer: "return=minimal" }) }
    catch (cleanupError) { console.error("order_cleanup", cleanupError) }
    throw error
  }
  await notifyOwner(`طلب جديد ${order.id}\n${draft.groom} و${draft.bride}\n${pkg.name} — ${pkg.price} ج\n${method} — عملية ${refNo}`)
  return send(res, 201, { orderId: order.id, ownerToken: token, inviteId: id, status: order.status })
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
  let opens: InviteOpenRow[] = []
  if (invites.length) {
    const ids = invites.map((i) => i.id).join(",")
    rsvps = await db<RsvpRow[]>(`rsvps?invite_id=in.(${ids})&select=*&order=created_at.desc&limit=1000`)
    try {
      opens = await db<InviteOpenRow[]>(`invite_opens?invite_id=in.(${ids})&select=*&order=created_at.desc&limit=10000`)
    } catch (error) {
      // توافق مؤقت مع قواعد البيانات التي لم تطبق عليها ترحيلة invite_opens بعد.
      if ((error as { status?: number }).status !== 404) throw error
    }
  }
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
        summary: { replies: mine.length, attending: yes.length, declined: mine.length - yes.length, guests: yes.reduce((n, r) => n + r.guests, 0), opens: opens.filter((o) => o.invite_id === invite.id).length, lastOpenedAt: opens.find((o) => o.invite_id === invite.id)?.created_at ?? null },
        rsvps: mine.map((r) => ({ id: r.id, name: r.name, phone: r.phone ?? "", attending: r.attending, guests: r.guests, note: r.note, createdAt: r.created_at })),
      }
    }),
  })
}
