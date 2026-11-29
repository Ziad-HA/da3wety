const DAY = 24 * 60 * 60 * 1000

/**
 * صلاحية الباقة: لحد أسبوع بعد الفرح. لو التاريخ فات (غلطة كتابة مثلاً) بندي أسبوع من التفعيل.
 * لو في كذا دعوة في الباقة بناخد أبعد تاريخ. الحد الأقصى للتاريخ (3 شهور) بيتراجع وقت الطلب.
 */
export function expiresAt(activatedAt: Date, weddingDates: unknown[]): string {
  let end = activatedAt.getTime() + 7 * DAY
  for (const value of weddingDates) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) continue
    const day = Date.parse(`${value}T00:00:00Z`)
    if (Number.isFinite(day)) end = Math.max(end, day + 8 * DAY)
  }
  return new Date(end).toISOString()
}
