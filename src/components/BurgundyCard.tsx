import type { CSSProperties } from "react"
import type { FieldKey, InviteDraft } from "../types"

type Props = {
  draft: InviteDraft
  en?: boolean
  vars: CSSProperties
  activeField?: FieldKey | null
  onSelect?: (field: FieldKey) => void
}

/** كارت كريمي بإطار دهبي لقالب الستارة العنابية. */
export function BurgundyCard({ draft, en = false, vars, activeField, onSelect }: Props) {
  const day = new Date(`${draft.date}T00:00:00`)
  const valid = Boolean(draft.date) && !Number.isNaN(day.getTime())
  const locale = en ? "en-GB" : "ar-EG"
  const date = valid ? new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(day) : (en ? "Date" : "التاريخ")
  const [hours, minutes] = draft.time.split(":").map(Number)
  const time = Number.isFinite(hours) && Number.isFinite(minutes)
    ? new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, hours, minutes))
    : (en ? "Time" : "الوقت")

  // في المحرر كل سطر بيبقى زرار يفتح خانته
  const line = (field: FieldKey, className: string, text: string) =>
    onSelect
      ? <button type="button" className={`edit-line ${className}${activeField === field ? " is-active" : ""}`} onClick={() => onSelect(field)}>{text}</button>
      : <p className={className}>{text}</p>

  return (
    <article className="invite bv-card" style={vars} dir={en ? "ltr" : "rtl"}>
      <div className="bv-frame">
        <img className="bv-floral bv-floral-left" src="/florals/rose.webp" alt="" aria-hidden="true" />
        <img className="bv-floral bv-floral-right" src="/florals/rose.webp" alt="" aria-hidden="true" />
        <p className="bv-basmala" dir="rtl" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        {line("opening", "bv-verse", draft.opening || "ومن آياته أن خلق لكم من أنفسكم أزواجًا لتسكنوا إليها وجعل بينكم مودة ورحمة")}
        <span className="bv-divider" aria-hidden="true">❦</span>
        {draft.groomFather || draft.brideFather || onSelect ? (
          <div className="bv-parents">
            {line("groomFather", "bv-parent", draft.groomFather || (en ? "Groom’s father" : "والد العريس"))}
            <i aria-hidden="true">&amp;</i>
            {line("brideFather", "bv-parent", draft.brideFather || (en ? "Bride’s father" : "والد العروسة"))}
          </div>
        ) : null}
        {line("hosts", "bv-hosts", draft.hosts || (en ? "We invite you to celebrate our wedding" : "نتشرف بدعوتكم لحضور حفل الزفاف"))}
        <div className="bv-names">
          {line("groom", "bv-name", draft.groom || (en ? "Groom" : "اسم العريس"))}
          <i>{en ? "&" : "و"}</i>
          {line("bride", "bv-name", draft.bride || (en ? "Bride" : "اسم العروسة"))}
        </div>
        {line("message", "bv-message", draft.message || (en ? "Your presence completes our joy" : "بحضوركم تكتمل فرحتنا"))}
        <div className="bv-details">
          {line("date", "bv-detail", date)}
          {line("time", "bv-detail", time)}
          {line("venue", "bv-detail", [draft.venue || (en ? "Venue" : "مكان الحفل"), draft.city].filter(Boolean).join(" — "))}
        </div>
      </div>
    </article>
  )
}
