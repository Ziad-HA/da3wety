import type { InviteDraft } from "../types"

/** رقم واتساب دولي من رقم مكتوب بأي شكل (مصري أو دولي). */
export function whatsappNumber(phone: string): string {
  const latin = phone.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
  const digits = latin.replace(/\D/g, "").replace(/^00/, "")
  if (/^01\d{9}$/.test(digits)) return `2${digits}`
  return digits.length >= 10 && !digits.startsWith("0") ? digits : ""
}

export function reminderLink(phone: string, guest: string, draft: InviteDraft, url: string): string {
  const number = whatsappNumber(phone)
  if (!number) return ""
  const date = new Date(`${draft.date}T12:00:00`).toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })
  const time = draft.time ? new Date(`2000-01-01T${draft.time}:00`).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" }) : ""
  const text = [
    `أهلاً ${guest} 🥹🤍`,
    `بنفكرك إننا مستنيينك في ${draft.occasion || "فرح"} ${draft.groom} و${draft.bride} ✨`,
    `📅 ${date}${time ? ` — ${time}` : ""}`,
    `📍 ${[draft.venue, draft.city].filter(Boolean).join(" — ")}`,
    draft.mapUrl,
    url,
  ].filter(Boolean).join("\n")
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}
