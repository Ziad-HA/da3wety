import { db, dbReady, eq, type InviteRow, type OrderRow } from "./db.js"

export type Meta = { groom: string; bride: string; templateId: string; date: string; venue: string }

/** القوالب اللي ليها فيديو عرسان: صورة الواتساب بتتعمل من الفيديو وعليها الأسامي (api/og-image). */
export const COUPLE = new Set(["burgundy-velvet", "pearl-shell", "garden-gate", "golden-palace"])

/** بيانات الدعوة لو متفعلة ومنتهتش، غير كده null. */
export async function metaFor(code: string): Promise<Meta | null> {
  try {
    if (/^[a-z0-9]{6,12}$/.test(code) && dbReady()) {
      const invites = await db<InviteRow[]>(`invites?id=${eq(code)}&select=*`)
      const invite = invites[0]
      if (!invite) return null
      // الدعوة الملغاة من لوحة التحكم ماتظهرش أساميها في المعاينة أو الفيديو
      if ((invite as InviteRow & { revoked_at?: string | null }).revoked_at) return null
      const orders = await db<OrderRow[]>(`orders?id=${eq(invite.order_id)}&select=status,expires_at`)
      if (orders[0]?.status !== "paid" || !orders[0].expires_at || Date.parse(orders[0].expires_at) <= Date.now()) return null
      return invite.draft as Meta
    }
    return null
  } catch {
    return null
  }
}
