/** بيانات التواصل ووسائل الدفع الخاصة بدعوتي. */
export const site = {
  name: "دعوتي",
  nameEn: "DA3WETY",
  whatsapp: "201276390301",
  email: "zh.nobii@gmail.com",
  vodafoneCash: "01098616961",
  instapay: "01098616961",
}

export type PackageId = "single" | "basic" | "plus" | "premium"

export const packages = [
  {
    id: "single",
    name: "الدعوة الأساسية",
    quantity: 1,
    price: 300,
    description: "دعوة واحدة لمناسبة واحدة — صالحة لحد أسبوع بعد الفرح.",
    features: ["أكتر من 10 خطوط عربي وإنجليزي", "صورة للعروسين (اختيارية)", "موسيقى من اختيارك", "تأكيد حضور ولوكيشن وعد تنازلي"],
    benefits: ["الدعوة صالحة لحد أسبوع بعد الفرح", "الطلب متاح لو الفرح خلال 3 شهور", "لينك خاص قابل للمشاركة طوال مدة الصلاحية"],
    paymentNote: "تحويل يدوي — أكّد التحويل من صفحة الدفع والدعوة هتتفعل على طول",
    label: "",
  },
] as const

export function getPackage(id: string | null | undefined) {
  return packages.find((item) => item.id === id) ?? packages[0]
}

export function isWalletMethodAvailable(method: "vodafone" | "instapay") {
  const number = method === "vodafone" ? site.vodafoneCash : site.instapay
  return /^01[0-9]{9}$/.test(number) && number !== "01000000000"
}

export const walletsArePlaceholders =
  !isWalletMethodAvailable("vodafone") && !isWalletMethodAvailable("instapay")

/** Date rules use Cairo's calendar day on both browser and server. */
export const MAX_MONTHS_AHEAD = 3
export const DATE_TOO_FAR_MESSAGE = "الطلب متاح للأفراح اللي ميعادها خلال 3 شهور. ارجع اطلب لما الميعاد يقرب."

export function todayInCairo(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now)
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? ""
  return `${part("year")}-${part("month")}-${part("day")}`
}

function addMonthsClamped(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number)
  const targetMonth = month - 1 + months
  const lastDay = new Date(Date.UTC(year, targetMonth + 1, 0)).getUTCDate()
  return new Date(Date.UTC(year, targetMonth, Math.min(day, lastDay))).toISOString().slice(0, 10)
}

export const maxInviteDate = (now = new Date()) => addMonthsClamped(todayInCairo(now), MAX_MONTHS_AHEAD)

export function isDateInPast(date: string, now = new Date()): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date < todayInCairo(now)
}

export function isDateTooFar(date: string, now = new Date()): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date > addMonthsClamped(todayInCairo(now), MAX_MONTHS_AHEAD)
}
