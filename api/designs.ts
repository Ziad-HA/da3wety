import { db, dbReady, eq } from "./_lib/db.js"
import { body, header, limited, param, send, type Req, type Res } from "./_lib/http.js"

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

type SavedDesignRow = { id: string; title: string; template_id: string; draft: unknown; created_at: string; updated_at: string }

export default async function handler(req: Req, res: Res) {
  if (!dbReady()) return send(res, 503, { error: "db_unavailable" })
  if (!["GET", "POST", "DELETE"].includes(req.method ?? "")) return send(res, 405, { error: "method" })
  try {
    const user = await authenticatedUser(req)
    if (!user) return send(res, 401, { error: "auth_required" })
    if (limited(`designs:${user.id}`, 180, 3600_000)) return send(res, 429, { error: "slow_down" })

    if (req.method === "GET") {
      const id = param(req, "id")
      const filter = id ? `id=${eq(id)}&` : ""
      const rows = await db<SavedDesignRow[]>(`saved_designs?${filter}user_id=${eq(user.id)}&select=id,title,template_id,draft,created_at,updated_at&order=updated_at.desc&limit=100`)
      return send(res, 200, { designs: rows })
    }

    if (req.method === "DELETE") {
      const id = String(body(req).id ?? param(req, "id"))
      if (!/^[0-9a-f-]{36}$/i.test(id)) return send(res, 400, { error: "bad_id" })
      await db(`saved_designs?id=${eq(id)}&user_id=${eq(user.id)}`, { method: "DELETE", prefer: "return=minimal" })
      return send(res, 200, { ok: true })
    }

    const payload = body(req)
    const id = String(payload.id ?? "")
    const draft = payload.draft
    if (!/^[0-9a-f-]{36}$/i.test(id) || !draft || typeof draft !== "object" || Array.isArray(draft)) return send(res, 400, { error: "bad_design" })
    const serialized = JSON.stringify(draft)
    if (serialized.length > 100_000) return send(res, 413, { error: "design_too_large" })
    const templateId = String((draft as Record<string, unknown>).templateId ?? "")
    if (!/^[a-z0-9-]{2,60}$/.test(templateId)) return send(res, 400, { error: "bad_template" })
    const title = String(payload.title ?? "").trim().slice(0, 100) || "تصميم محفوظ"

    const existing = await db<SavedDesignRow[]>(`saved_designs?id=${eq(id)}&select=id,user_id`)
    if (existing.length && (existing[0] as SavedDesignRow & { user_id?: string }).user_id !== user.id) return send(res, 409, { error: "design_owned_by_another_account" })
    if (existing.length) {
      await db(`saved_designs?id=${eq(id)}&user_id=${eq(user.id)}`, {
        method: "PATCH", body: { title, template_id: templateId, draft, updated_at: new Date().toISOString() }, prefer: "return=minimal",
      })
    } else {
      const count = await db<Array<{ id: string }>>(`saved_designs?user_id=${eq(user.id)}&select=id&limit=100`)
      if (count.length >= 100) return send(res, 409, { error: "design_limit" })
      await db("saved_designs", { method: "POST", body: { id, user_id: user.id, title, template_id: templateId, draft }, prefer: "return=minimal" })
    }
    return send(res, 200, { ok: true, id, updatedAt: new Date().toISOString() })
  } catch (error) {
    console.error("designs", error)
    return send(res, 500, { error: "server" })
  }
}
