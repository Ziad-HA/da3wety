import { isDateInPast, isDateTooFar } from "../src/config.js"
import { sanitizeDraft } from "../src/lib/sanitize.js"
import { db, dbReady, eq, type InviteRow, type OrderRow } from "./_lib/db.js"
import { expiresAt } from "./_lib/expiry.js"
import { body, clientIp, limited, param, send, type Req, type Res } from "./_lib/http.js"
import { inviteId } from "./_lib/ids.js"

export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  try {
    if (req.method === "GET") return await read(req, res)
    if (req.method === "POST") return await add(req, res)
    if (req.method === "PATCH") return await edit(req, res)
    return send(res, 405, { error: "method" })
  } catch (error) {
    console.error("invites", error)
    return send(res, 500, { error: "server" })
  }
}

/** قراءة دعوة عامة (للضيوف). مش بتظهر إلا بعد تفعيل الطلب. */
async function read(req: Req, res: Res) {
  // Rejected invitations must stop serving immediately; never keep public invite responses in shared caches.
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate")
  const id = param(req, "id")
  if (!/^[a-z0-9]{6,12}$/.test(id)) return send(res, 404, { error: "not_found" })
  const invites = await db<InviteRow[]>(`invites?id=${eq(id)}&select=*`)
  const invite = invites[0]
  if (!invite) return send(res, 404, { error: "not_found" })
  if ((invite as InviteRow & { revoked_at?: string | null }).revoked_at) return send(res, 200, { status: "expired" })
  const orders = await db<OrderRow[]>(`orders?id=${eq(invite.order_id)}&select=status,expires_at`)
  if (orders[0]?.status === "rejected") return send(res, 200, { status: "expired" })
  if (orders[0]?.status !== "paid") return send(res, 200, { status: "pending" })
  if (!orders[0].expires_at || Date.parse(orders[0].expires_at) <= Date.now()) return send(res, 200, { status: "expired" })
  return res.status(200).json({ status: "ready", inviteId: invite.id, draft: invite.draft })
}

/** صاحب الطلب يعدّل بيانات دعوته (نفس اللينك ونفس القالب) لحد يوم المناسبة. */
async function edit(req: Req, res: Res) {
  if (limited(`edit:${clientIp(req)}`, 20, 3600_000)) return send(res, 429, { error: "slow_down" })
  const b = body(req)
  const token = String(b.token ?? "")
  const id = String(b.inviteId ?? "")
  const draft = sanitizeDraft(b.draft)
  if (token.length < 20 || !/^[a-z0-9]{6,12}$/.test(id) || !draft || !draft.groom || !draft.bride || !draft.date) return send(res, 400, { error: "bad_request" })
  if (isDateInPast(draft.date)) return send(res, 400, { error: "date_in_past" })
  if (isDateTooFar(draft.date)) return send(res, 400, { error: "date_too_far" })
  const order = (await db<OrderRow[]>(`orders?owner_token=${eq(token)}&select=*`))[0]
  if (!order) return send(res, 404, { error: "not_found" })
  if (order.status !== "paid") return send(res, 402, { error: "not_paid" })
  if (!order.expires_at || Date.parse(order.expires_at) <= Date.now()) return send(res, 410, { error: "expired" })
  const invite = (await db<InviteRow[]>(`invites?id=${eq(id)}&order_id=${eq(order.id)}&select=*`))[0]
  if (!invite || (invite as InviteRow & { revoked_at?: string | null }).revoked_at) return send(res, 404, { error: "not_found" })
  const old = invite.draft as { date?: string; templateId?: string }
  // بعد المناسبة مينفعش نفس الدعوة تتحول لمناسبة تانية
  if (old.date && isDateInPast(old.date)) return send(res, 409, { error: "event_passed" })
  if (old.templateId !== draft.templateId) return send(res, 400, { error: "bad_request" })
  await db(`invites?id=${eq(id)}`, { method: "PATCH", body: { draft }, prefer: "return=minimal" })
  const next = expiresAt(new Date(order.paid_at ?? order.created_at), [draft.date])
  if (Date.parse(next) > Date.parse(order.expires_at)) await db(`orders?id=${eq(order.id)}`, { method: "PATCH", body: { expires_at: next }, prefer: "return=minimal" })
  return send(res, 200, { ok: true })
}

/** إضافة دعوة جديدة داخل باقة مدفوعة (صاحب الباقة بيبعت الـ token بتاعه). */
async function add(req: Req, res: Res) {
  if (limited(`inv:${clientIp(req)}`, 30, 3600_000)) return send(res, 429, { error: "slow_down" })
  const b = body(req)
  const token = String(b.token ?? "")
  const draft = sanitizeDraft(b.draft)
  if (token.length < 20 || !draft) return send(res, 400, { error: "bad_request" })
  if (isDateInPast(draft.date)) return send(res, 400, { error: "date_in_past" })
  if (isDateTooFar(draft.date)) return send(res, 400, { error: "date_too_far" })
  const orders = await db<OrderRow[]>(`orders?owner_token=${eq(token)}&select=*`)
  const order = orders[0]
  if (!order) return send(res, 404, { error: "not_found" })
  if (order.status !== "paid") return send(res, 402, { error: "not_paid" })
  if (!order.expires_at || Date.parse(order.expires_at) <= Date.now()) return send(res, 410, { error: "expired" })
  const existing = await db<InviteRow[]>(`invites?order_id=${eq(order.id)}&select=id`)
  if (existing.length >= order.quantity) return send(res, 409, { error: "package_full" })
  const id = inviteId()
  try {
    await db("invites", { method: "POST", body: { id, order_id: order.id, draft }, prefer: "return=minimal" })
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    if (message.includes("package_full")) return send(res, 409, { error: "package_full" })
    if (message.includes("order_not_paid")) return send(res, 402, { error: "not_paid" })
    if (message.includes("order_expired")) return send(res, 410, { error: "expired" })
    throw error
  }
  // دعوة جديدة بتاريخ أبعد بتمد صلاحية الباقة (بنفس القاعدة)
  const next = expiresAt(new Date(order.paid_at ?? order.created_at), [draft.date])
  if (Date.parse(next) > Date.parse(order.expires_at)) await db(`orders?id=${eq(order.id)}`, { method: "PATCH", body: { expires_at: next }, prefer: "return=minimal" })
  return send(res, 201, { inviteId: id, remaining: order.quantity - existing.length - 1 })
}
