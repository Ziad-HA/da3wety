import { formatArabicDate } from "../lib/format"
import type { InviteDraft } from "../types"

/** كارت قصر ڤاليري: نفس المكوّن من جوه ومن برا. */
export function ChateauCard({ draft, en = false }: { draft: InviteDraft; en?: boolean }) {
  const validDate = Boolean(draft.date) && !Number.isNaN(new Date(`${draft.date}T00:00:00`).getTime())

  return (
    <div className="chx-hero-inner" dir={en ? "ltr" : "rtl"}>
      <img src="/chateau/hero_card_blank.jpg" alt="" className="chx-hero-bg" />
      <div className="chx-hero-content">
        <h1 className="chx-hero-names">
          <span>{draft.groom}</span>
          <span className="chx-amp">{en ? "&" : "و"}</span>
          <span>{draft.bride}</span>
        </h1>
        <p className="chx-hero-hosts">{draft.hosts || (en ? "Together with their families, we invite you to celebrate." : "يتشرف الأهل بدعوتكم لحضور حفل الزفاف")}</p>
        {validDate ? <p className="chx-hero-date">{new Date(`${draft.date}T00:00:00`).toLocaleDateString(en ? "en-US" : "ar-EG", { day: "numeric", month: "long", year: "numeric" })}</p> : null}
        {draft.venue ? <p className="chx-hero-venue">{draft.venue}</p> : null}
      </div>
    </div>
  )
}
