import { db, dbReady, eq, type InviteRow, type OrderRow, type RsvpRow } from "./_lib/db.js"
import { body, clientIp, limited, send, type Req, type Res } from "./_lib/http.js"

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(CONTROL, "").replace(/\s+/g, " ").trim().slice(0, max) : "")

/** تأكيد حضور من ضيف. */
export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  if (req.method !== "POST") return send(res, 405, { error: "method" })
  try {
    if (limited(`rsvp:${clientIp(req)}`, 15, 3600_000)) return send(res, 429, { error: "slow_down" })
    const b = body(req)
    const id = String(b.inviteId ?? "")
    if (b.view === true) {
      // عدّاد فتح الدعوة: مابيتحسبش أكتر من 40 مرة في الساعة من نفس الجهاز/الشبكة
      if (!/^[a-z0-9]{6,12}$/.test(id) || limited(`view:${clientIp(req)}`, 40, 3600_000)) return send(res, 204, {})
      try { await db("rpc/bump_invite_view", { method: "POST", body: { p_id: id, p_fresh: b.fresh === true }, prefer: "return=minimal" }) } catch { /* العدّاد مش أساسي */ }
      return send(res, 204, {})
    }
    const name = clean(b.name, 60)
    const phone = clean(b.phone, 24)
    const rawPhoneDigits = phone.replace(/\D/g, "")
    const phoneDigits = rawPhoneDigits.startsWith("0020")
      ? rawPhoneDigits.slice(2)
      : rawPhoneDigits.startsWith("0") && rawPhoneDigits.length === 11
        ? `20${rawPhoneDigits.slice(1)}`
        : rawPhoneDigits
    const attending = b.attending === true
    const guests = attending ? Math.min(10, Math.max(1, Math.floor(Number(b.guests) || 1))) : 0
    const note = clean(b.note, 200)
    if (!/^[a-z0-9]{6,12}$/.test(id) || name.length < 2 || phoneDigits.length < 8 || phoneDigits.length > 15 || !/^[0-9+() .-]{8,24}$/.test(phone) || typeof b.attending !== "boolean") return send(res, 400, { error: "bad_request" })

    const invites = await db<InviteRow[]>(`invites?id=${eq(id)}&select=id,order_id,revoked_at`)
    const invite = invites[0]
    if (!invite) return send(res, 404, { error: "not_found" })
    if ((invite as InviteRow & { revoked_at?: string | null }).revoked_at) return send(res, 410, { error: "expired" })
    const orders = await db<OrderRow[]>(`orders?id=${eq(invite.order_id)}&select=status,expires_at`)
    if (orders[0]?.status !== "paid") return send(res, 403, { error: "inactive" })
    if (!orders[0].expires_at || Date.parse(orders[0].expires_at) <= Date.now()) return send(res, 410, { error: "expired" })
    // رقم الهاتف يحدد رد الضيف لنفس الدعوة؛ إعادة الإرسال تحدّث الرد بدل تكراره.
    // نبحث عن الرد السابق قبل حدّ السعة حتى يظل الضيف قادرًا على تعديل رده عند امتلاء القائمة.
    const existing = await db<Pick<RsvpRow, "id">[]>(`rsvps?invite_id=${eq(id)}&phone=${eq(phoneDigits)}&select=id&limit=1`)
    const response = { name, phone: phoneDigits, attending, guests, note: note || null }
    if (existing[0]) {
      await db(`rsvps?id=${eq(String(existing[0].id))}`, { method: "PATCH", body: response, prefer: "return=minimal" })
      return send(res, 200, { ok: true, updated: true })
    }
    const count = await db<Pick<RsvpRow, "id">[]>(`rsvps?invite_id=${eq(id)}&select=id&limit=1000`)
    if (count.length >= 1000) return send(res, 409, { error: "full" })
    await db("rsvps?on_conflict=invite_id,phone", { method: "POST", body: { invite_id: id, ...response }, prefer: "resolution=merge-duplicates,return=minimal" })
    return send(res, 201, { ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    if (message.includes("rsvp_list_full")) return send(res, 409, { error: "full" })
    console.error("rsvp", error)
    return send(res, 500, { error: "server" })
  }
}
