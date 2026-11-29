import { PhotoMoments } from "./PhotoMoments"
import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { formatArabicDate, formatArabicTime } from "../lib/format"
import { Invitation } from "./Invitation"
import { VenueMap } from "./VenueMap"
import { mapLink } from "../lib/maps"
import type { InviteDraft } from "../types"

function RoyalCountdown({ draft, language = "ar" }: { draft: InviteDraft; language?: "ar" | "en" }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  const target = new Date(`${draft.date}T${draft.time || "00:00"}:00`).getTime()
  if (!draft.date || Number.isNaN(target)) return null

  const remaining = Math.max(0, target - now)
  const units: [number, string, string][] = [
    [Math.floor(remaining / 86400000), language === "en" ? "days" : "يوم", "days"],
    [Math.floor((remaining % 86400000) / 3600000), language === "en" ? "hours" : "ساعة", "hours"],
    [Math.floor((remaining % 3600000) / 60000), language === "en" ? "minutes" : "دقيقة", "minutes"],
    [Math.floor((remaining % 60000) / 1000), language === "en" ? "seconds" : "ثانية", "seconds"],
  ]

  return (
    <div className="royal-count-grid" dir={language === "en" ? "ltr" : "rtl"} aria-label={language === "en" ? "Time until the event" : "الوقت المتبقي على المناسبة"}>
      {units.map(([value, label, key]) => (
        <div className="royal-count-cell" key={key}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

export function RoyalBlueInvite({ draft, preview = false, endingAdditions, language = "ar" }: { draft: InviteDraft; preview?: boolean; endingAdditions?: ReactNode; language?: "ar" | "en" }) {
  const en = language === "en"
  const [locationNotice, setLocationNotice] = useState("")
  const locationUrl = mapLink(draft)
  async function shareLocation() {
    if (navigator.share) {
      try { await navigator.share({ title: `موقع ${draft.venue}`, url: locationUrl }); setLocationNotice(en ? "Location sharing opened." : "تم فتح مشاركة اللوكيشن."); return }
      catch { /* النسخ بديل المشاركة */ }
    }
    try { await navigator.clipboard.writeText(locationUrl); setLocationNotice(en ? "Location link copied." : "تم نسخ رابط اللوكيشن.") }
    catch { setLocationNotice(en ? "Could not copy automatically. Open and copy the location link." : "تعذر النسخ تلقائيًا. افتح رابط اللوكيشن وانسخه.") }
  }
  async function copyLocation() {
    try { await navigator.clipboard.writeText(locationUrl); setLocationNotice("تم نسخ رابط اللوكيشن.") }
    catch { setLocationNotice("تعذر النسخ تلقائيًا. افتح رابط اللوكيشن وانسخه.") }
  }
  const validDate = Boolean(draft.date) && !Number.isNaN(new Date(`${draft.date}T00:00:00`).getTime())
  const calendarUrl = validDate ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent((en ? `Wedding ${draft.groom} & ${draft.bride}` : `فرح ${draft.groom} و${draft.bride}`))}&dates=${draft.date.replaceAll("-", "")}T${(draft.time || "18:00").replace(":", "")}00/${draft.date.replaceAll("-", "")}T${String(Number((draft.time || "18:00").slice(0, 2)) + 3).padStart(2, "0")}${(draft.time || "18:00").slice(3, 5)}00&details=${encodeURIComponent(en ? "We would be delighted to celebrate with you." : "يسعدنا حضوركم ومشاركتنا فرحتنا")}&location=${encodeURIComponent([draft.venue, draft.venueAddress, draft.city].filter(Boolean).join(" - "))}` : ""


  return (
    <article className="royal-invite" dir={en ? "ltr" : "rtl"} lang={language}>
      <div className="fern-full">
        <Invitation draft={draft} en={en} />
      </div>
      <div className="royal-flower-divider" aria-hidden="true"><img src="/chateau/royal-blue-floral.webp" alt="" /></div>
      <div className="invite-additions" dir={en ? "ltr" : "rtl"} lang={language} style={{ "--add-paper": "#F1F6FC", "--add-ink": "#173B60", "--add-gold": "#B99655", "--add-soft": "#526A85" } as CSSProperties}>
        {(draft.groomFather?.trim() || draft.brideFather?.trim()) ? <section className="invite-additions-parents" aria-label={en ? "Couple’s parents" : "والدا العروسين"}>
          <img src="/chateau/royal-blue-floral.webp" alt="" aria-hidden="true" />
          <p className="invite-additions-parents-intro">{en ? "Together with their families" : "بكل الحب يتشرفان بدعوتكم"}</p>
          <div className="invite-additions-parent">
            <span>{en ? "Groom’s father" : "والد العريس الأستاذ"}</span>
            <strong>{draft.groomFather || "—"}</strong>
          </div>
          <span className="invite-additions-parents-heart" aria-hidden="true">♡</span>
          <div className="invite-additions-parent">
            <span>{en ? "Bride’s father" : "والد العروسة الأستاذ"}</span>
            <strong>{draft.brideFather || "—"}</strong>
          </div>
          <img src="/chateau/royal-blue-floral.webp" alt="" aria-hidden="true" />
        </section> : null}
      </div>
      <PhotoMoments draft={draft} preview={preview} en={en} />
      <section className="royal-details-section royal-opening-section">
        <span className="royal-count-ornament" aria-hidden="true">✦ ❦ ✦</span>
        <p className="royal-count-eyebrow">{en ? "Our story begins" : "بداية فرحتنا"}</p>
        <p className="royal-opening-text" style={{ maxWidth: "680px", margin: 0, color: "#526A85", fontSize: "1rem", lineHeight: 1.9 }}>{draft.opening || (en ? "And among His signs is that He created for you spouses from among yourselves so that you may find comfort in them." : "ومن آياته أن خلق لكم من أنفسكم أزواجًا لتسكنوا إليها وجعل بينكم مودة ورحمة")}</p>
      </section>
      <section className="royal-countdown-section">
        <div className="royal-count-ornament" aria-hidden="true">✦ ❦ ✦</div>
        <p className="royal-count-eyebrow">{en ? "A day to celebrate together" : "موعد يجمعنا على الفرح"}</p>
        <h2>{en ? "Counting down to our day" : "باقي على فرحتنا"}</h2>
        {validDate ? (
          <>
            <p className="royal-count-date">{new Date(`${draft.date}T00:00:00`).toLocaleDateString(en ? "en-US" : "ar-EG", { day: "numeric", month: "long", year: "numeric" })}</p>
            <RoyalCountdown draft={draft} language={language} />
          </>
        ) : (
          <p className="royal-count-empty">{en ? "The countdown will appear after you set the event date." : "سيظهر العد التنازلي بعد تحديد موعد المناسبة"}</p>
        )}
        <div className="royal-count-ornament royal-count-bottom" aria-hidden="true">❦</div>
      </section>
      <section className="royal-details-section">
        <span className="royal-count-ornament" aria-hidden="true">✦ ❦ ✦</span>
        <p className="royal-count-eyebrow">{en ? "Join us for the celebration" : "مستنيينكم تشاركونا"}</p>
        <h2>{en ? "Date & venue" : "ميعادنا ومكاننا"}</h2>
        {validDate ? <p className="royal-count-date">{new Date(`${draft.date}T00:00:00`).toLocaleDateString(en ? "en-US" : "ar-EG", { day: "numeric", month: "long", year: "numeric" })} · {new Intl.DateTimeFormat(en ? "en-US" : "ar-EG", { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, Number(draft.time.split(":")[0]), Number(draft.time.split(":")[1])))}</p> : null}
        <div className="royal-detail-card"><span>⌖</span><strong>{draft.venue || (en ? "Event venue" : "مكان المناسبة")}</strong>{draft.venueAddress ? <p>{draft.venueAddress}</p> : null}{draft.city ? <small>{draft.city}</small> : null}</div>
        {locationNotice ? <p className="royal-location-notice" role="status">{locationNotice}</p> : null}
        <a className="royal-map-link" href={locationUrl} target="_blank" rel="noreferrer">{en ? "⌖ Open location" : "⌖ فتح اللوكيشن"}</a>
        <button type="button" className="royal-map-link" onClick={shareLocation}>{en ? "Share location ↗" : "مشاركة اللوكيشن ↗"}</button>
        <button type="button" className="royal-map-link" onClick={copyLocation}>{en ? "Copy location link" : "نسخ رابط اللوكيشن"}</button>
        {validDate ? <a className="royal-calendar-link" href={calendarUrl} target="_blank" rel="noreferrer">{en ? "＋ Add to calendar" : "＋ أضف الموعد إلى التقويم"}</a> : null}
        <VenueMap draft={draft} />
      </section>
      <div className="royal-flower-bottom" aria-hidden="true"><img src="/chateau/royal-blue-floral.webp" alt="" /></div>
      {endingAdditions}
    </article>
  )
}
