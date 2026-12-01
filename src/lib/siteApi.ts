export type Review = { id: number; name: string; body: string; rating: number }
export type AdminReview = Review & { order_id: string; approved: boolean; created_at: string }
export type FunnelRow = { day: string; step: string; hits: number }
export type Step = "visit" | "preview" | "editor" | "checkout" | "order"

/** صور آراء العملاء الحقيقية (سكرين شوت) — تتحط في public/reviews وتتكتب هنا */
export const reviewShots: string[] = []

const post = (payload: unknown, headers: Record<string, string> = {}) =>
  fetch("/api/site", { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(payload), keepalive: true })

/** بنعدّ كل خطوة مرة واحدة بس في الزيارة. أي فشل بيتجاهل. */
export function track(step: Step) {
  try {
    if (sessionStorage.getItem(`step:${step}`) || sessionStorage.getItem("da3wetna-admin-key")) return
    sessionStorage.setItem(`step:${step}`, "1")
    void post({ type: "step", step }).catch(() => undefined)
  } catch { /* ignore */ }
}

export async function fetchReviews(): Promise<Review[]> {
  try {
    const r = await fetch("/api/site")
    const data = (await r.json()) as { reviews?: Review[] }
    return r.ok && Array.isArray(data.reviews) ? data.reviews : []
  } catch { return [] }
}

export async function sendReview(payload: { token: string; name: string; body: string; rating: number }): Promise<number> {
  try { return (await post({ type: "review", ...payload })).status } catch { return 0 }
}

export async function adminSite(key: string): Promise<{ funnel: FunnelRow[]; reviews: AdminReview[] } | null> {
  try {
    const r = await fetch("/api/site?admin=1", { headers: { "x-admin-key": key } })
    const data = await r.json()
    return r.ok && Array.isArray(data.funnel) ? data : null
  } catch { return null }
}

export async function moderateReview(key: string, id: number, action: "approve" | "hide" | "delete"): Promise<boolean> {
  try { return (await post({ type: "moderate", id, action }, { "x-admin-key": key })).ok } catch { return false }
}
