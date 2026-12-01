import { db, dbReady, eq, type OrderRow } from "./_lib/db.js"
import { body, clientIp, header, limited, param, safeEqual, send, type Req, type Res } from "./_lib/http.js"

/** آراء العملاء + عدّاد خطوات الزوار (من غير أي بيانات شخصية في العدّاد). */
const STEPS = ["visit", "preview", "editor", "checkout", "order"]
type ReviewRow = { id: number; order_id: string; name: string; body: string; rating: number; approved: boolean; created_at: string }

const clean = (value: unknown, max: number) =>
  // eslint-disable-next-line no-control-regex
  typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim().slice(0, max) : ""

function isAdmin(req: Req) {
  const key = process.env.ADMIN_KEY ?? ""
  return key.length >= 6 && safeEqual(header(req, "x-admin-key"), key)
}

export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  try {
    if (req.method === "GET") {
      if (param(req, "admin")) {
        if (limited(`site-admin:${clientIp(req)}`, 60, 600_000)) return send(res, 429, { error: "slow_down" })
        if (!isAdmin(req)) return send(res, 401, { error: "unauthorized" })
        const since = new Date(Date.now() - 29 * 86400_000).toISOString().slice(0, 10)
        const [funnel, reviews] = await Promise.all([
          db<{ day: string; step: string; hits: number }[]>(`funnel_daily?day=gte.${since}&select=day,step,hits&limit=1000`),
          db<ReviewRow[]>("reviews?select=*&order=created_at.desc&limit=100"),
        ])
        return send(res, 200, { funnel, reviews })
      }
      const rows = await db<ReviewRow[]>("reviews?approved=eq.true&select=id,name,body,rating&order=created_at.desc&limit=12")
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
      return res.status(200).json({ reviews: rows.map((r) => ({ id: r.id, name: r.name, body: r.body, rating: r.rating })) })
    }
    if (req.method !== "POST") return send(res, 405, { error: "method" })

    const b = body(req)
    const ip = clientIp(req)

    if (b.type === "step") {
      const step = String(b.step ?? "")
      if (!STEPS.includes(step)) return send(res, 400, { error: "bad_request" })
      if (limited(`step:${ip}`, 60, 3600_000)) return send(res, 429, { error: "slow_down" })
      await db("rpc/bump_step", { method: "POST", body: { p_step: step } })
      return send(res, 200, { ok: true })
    }

    if (b.type === "review") {
      if (limited(`review:${ip}`, 6, 3600_000)) return send(res, 429, { error: "slow_down" })
      const token = String(b.token ?? "")
      const name = clean(b.name, 40)
      const text = clean(b.body, 400)
      const rating = Number(b.rating)
      if (token.length < 20 || name.length < 2 || text.length < 5 || !Number.isInteger(rating) || rating < 1 || rating > 5) return send(res, 400, { error: "bad_request" })
      // رأي واحد لكل طلب، ومن صاحب طلب حقيقي بس
      const orders = await db<OrderRow[]>(`orders?owner_token=${eq(token)}&select=id,status`)
      if (orders[0]?.status !== "paid") return send(res, 403, { error: "not_customer" })
      // أي تعديل على الرأي بيرجعه للمراجعة
      await db("reviews?on_conflict=order_id", { method: "POST", body: { order_id: orders[0].id, name, body: text, rating, approved: false }, prefer: "resolution=merge-duplicates,return=minimal" })
      return send(res, 201, { ok: true })
    }

    if (b.type === "moderate") {
      if (limited(`site-admin:${ip}`, 60, 600_000)) return send(res, 429, { error: "slow_down" })
      if (!isAdmin(req)) return send(res, 401, { error: "unauthorized" })
      const id = Number(b.id)
      const action = String(b.action ?? "")
      if (!Number.isInteger(id) || !["approve", "hide", "delete"].includes(action)) return send(res, 400, { error: "bad_request" })
      if (action === "delete") await db(`reviews?id=eq.${id}`, { method: "DELETE", prefer: "return=minimal" })
      else await db(`reviews?id=eq.${id}`, { method: "PATCH", body: { approved: action === "approve" }, prefer: "return=minimal" })
      return send(res, 200, { ok: true })
    }
    return send(res, 400, { error: "bad_request" })
  } catch (error) {
    console.error("site", error)
    return send(res, 500, { error: "server" })
  }
}
