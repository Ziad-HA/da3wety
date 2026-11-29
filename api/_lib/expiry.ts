const DAY = 24 * 60 * 60 * 1000
const VALIDITY_DAYS = 30

/**
 * صلاحية الباقة: 30 يوم بعد آخر مناسبة مسجلة فيها.
 * لو تاريخ المناسبة فات بالفعل، نبدأ مدة 30 يوم من التفعيل.
 */
export function expiresAt(activatedAt: Date, weddingDates: unknown[]): string {
  let end = activatedAt.getTime() + VALIDITY_DAYS * DAY
  for (const value of weddingDates) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) continue
    const day = Date.parse(`${value}T00:00:00Z`)
    if (Number.isFinite(day)) end = Math.max(end, day + (VALIDITY_DAYS + 1) * DAY)
  }
  return new Date(end).toISOString()
}
