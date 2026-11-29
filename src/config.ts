/** بيانات التواصل ووسائل الدفع الخاصة بدعوتي. */
export const site = {
  name: "دعوتي",
  nameEn: "DA3WETY",
  whatsapp: "201276390301",
  email: "zh.nobii@gmail.com",
  vodafoneCash: "01098616961",
  instapay: "@z.nobii99",
}

export type PackageId = "single" | "basic" | "plus" | "premium"

export const packages = [
  {
    id: "single",
    name: "باقة الدعوة الواحدة",
    quantity: 1,
    price: 300,
    description: "لمناسبة واحدة — دعوة واحدة بالمحرر الكامل، صالحة لمدة 30 يوم من تاريخ الفرح.",
    features: [
      "أكتر من 10 خطوط عربي وإنجليزي",
      "صورة للعروسين (اختيارية)",
      "موسيقى من اختيارك",
      "تأكيد حضور ولوكيشن وعد تنازلي",
    ],
    benefits: ["الدعوة صالحة لمدة 30 يوم بعد الفرح", "الطلب متاح لو الفرح خلال 3 شهور", "لينك خاص قابل للمشاركة طوال مدة الصلاحية"],
    paymentNote: "تحويل يدوي — بنفعّلها أول ما نشوف إيصال",
    label: "",
  },
] as const

/** باقات خاصة بالشركاء — لا تظهر في صفحة الباقات العامة ولا تُفعّل من طلب العميل العادي. */
export const partnerPackages = [
  {
    id: "partner-plus",
    name: "الباقة المتقدمة للشركاء",
    quantity: 9,
    price: 1000,
    description: "9 دعوات مستقلة للشركاء المعتمدين",
    features: ["إنشاء 9 دعوات مختلفة", "تخصيص كل دعوة ومعاينتها قبل التفعيل"],
    label: "للشركاء فقط",
  },
  {
    id: "partner-premium",
    name: "الباقة الاحترافية للشركاء",
    quantity: 50,
    price: 2500,
    description: "50 دعوة مستقلة للشركاء المعتمدين",
    features: ["إنشاء 50 دعوة مختلفة", "تخصيص كل دعوة ومعاينتها قبل التفعيل"],
    label: "للشركاء فقط",
  },
] as const

export function getPackage(id: string | null | undefined) {
  return packages.find((item) => item.id === id) ?? packages[0]
}

export function isWalletMethodAvailable(method: "vodafone" | "instapay") {
  return method === "vodafone"
    ? /^01[0-9]{9}$/.test(site.vodafoneCash) && site.vodafoneCash !== "01000000000"
    : /^@[a-zA-Z0-9._-]{3,30}$/.test(site.instapay) && site.instapay !== "@username"
}

export const walletsArePlaceholders =
  !isWalletMethodAvailable("vodafone") && !isWalletMethodAvailable("instapay")

/** الطلب متاح للأفراح اللي ميعادها خلال المدة دي بس. */
export const MAX_MONTHS_AHEAD = 3
export const DATE_TOO_FAR_MESSAGE = "الطلب متاح للأفراح اللي ميعادها خلال 3 شهور. ارجع اطلب لما الميعاد يقرب."

export function isDateTooFar(date: string, now = new Date()) {
  const limit = new Date(now)
  limit.setMonth(limit.getMonth() + MAX_MONTHS_AHEAD)
  return /^\\d{4}-\\d{2}-\\d{2}$/.test(date) && date > limit.toISOString().slice(0, 10)
}
