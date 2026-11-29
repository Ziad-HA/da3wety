import { formatArabicDate } from "../lib/format"
import type { InviteDraft } from "../types"

/** كارت قصر ڤاليري: نفس المكوّن من جوه ومن برا. */
export function ChateauCard({ draft }: { draft: InviteDraft }) {
  const validDate = Boolean(draft.date) && !Number.isNaN(new Date(`${draft.date}T00:00:00`).getTime())

  return (
    <div className="chx-hero-inner">
      <img src="/chateau/hero_card_blank.jpg" alt="" className="chx-hero-bg" />
      <div className="chx-hero-content">
        <h1 className="chx-hero-names">
          <span>{draft.groom}</span>
          <span className="chx-amp">و</span>
          <span>{draft.bride}</span>
        </h1>
        <p className="chx-hero-hosts">{draft.hosts || "يتشرف الأهل بدعوتكم لحضور حفل الزفاف"}</p>
        {validDate ? <p className="chx-hero-date">{formatArabicDate(draft.date)}</p> : null}
        {draft.venue ? <p className="chx-hero-venue">{draft.venue}</p> : null}
      </div>
    </div>
  )
}
