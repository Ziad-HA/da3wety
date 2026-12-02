import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { PhotoMoments } from "./PhotoMoments"
import { ChateauCard } from "./ChateauCard"
import { formatArabicDate } from "../lib/format"
import { mapLink } from "../lib/maps"
import { VenueMap } from "./VenueMap"
import { InviteParents } from "./InviteAdditions"
import type { InviteDraft } from "../types"

const pad = (n: number) => String(n).padStart(2, "0")

const formatTime = (value: string, language: "ar" | "en" = "ar") => {
  const [hour, minute] = value.split(":").map(Number)
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value
  return new Intl.DateTimeFormat(language === "en" ? "en-US" : "ar-EG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(2000, 0, 1, hour, minute))
}

function downloadIcs(draft: InviteDraft) {
  const [year, month, day] = draft.date.split("-").map(Number)
  const [hour, minute] = (draft.time || "18:00").split(":").map(Number)
  const start = `${year}${pad(month)}${pad(day)}T${pad(hour)}${pad(minute)}00`
  const end = `${year}${pad(month)}${pad(day)}T${pad(Math.min(23, hour + 4))}${pad(minute)}00`
  const clean = (value: string) => value.replace(/[,;\\]/g, " ").replace(/\n/g, " ")
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//da3wetna//AR",
    "BEGIN:VEVENT",
    `UID:${start}@da3wetna`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${clean("زفاف " + draft.groom + " و" + draft.bride)}`,
    `LOCATION:${clean([draft.venue, draft.venueAddress, draft.city].filter(Boolean).join(" - "))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")

  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = "موعد-الزفاف.ics"
  link.click()
  URL.revokeObjectURL(url)
}

function Countdown({ draft, language = "ar" }: { draft: InviteDraft; language?: "ar" | "en" }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const target = new Date(`${draft.date}T${draft.time || "00:00"}:00`).getTime()
  if (!draft.date || Number.isNaN(target)) return null

  const left = Math.max(0, target - now)
  const cells: [number, string][] = [
    [Math.floor(left / 86400000), language === "en" ? "days" : "يوم"],
    [Math.floor((left % 86400000) / 3600000), language === "en" ? "hours" : "ساعة"],
    [Math.floor((left % 3600000) / 60000), language === "en" ? "minutes" : "دقيقة"],
    [Math.floor((left % 60000) / 1000), language === "en" ? "seconds" : "ثانية"],
  ]

  return (
    <div className="chx-count" dir={language === "en" ? "ltr" : "rtl"}>
      {cells.map(([value, label]) => (
        <div key={label} className="chx-count-item">
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

type Props = { draft: InviteDraft; rsvp?: ReactNode; shareUrl?: string; preview?: boolean; language?: "ar" | "en" }

export function ChateauInvite({ draft, rsvp, preview = false, language = "ar" }: Props) {
  const en = language === "en"
  const root = useRef<HTMLElement>(null)
  const style = {
    "--chx-paper": "#F5F2EA",
    "--chx-ink": "#1E4030",
    "--chx-green": "#2D5A40",
    "--chx-soft": "#5A7A60",
    "--chx-gold": "#8A7542",
  } as CSSProperties

  const date = new Date(`${draft.date}T00:00:00`)
  const validDate = Boolean(draft.date) && !Number.isNaN(date.getTime())
  const hasMap = Boolean(draft.mapUrl || draft.venueLat != null || draft.venueLng != null || draft.venue || draft.venueAddress)
  const locationUrl = mapLink(draft)
  const [locationNotice, setLocationNotice] = useState("")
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

  useEffect(() => {
    const element = root.current
    if (!element || !("IntersectionObserver" in window)) return

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in")
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })

    element.querySelectorAll(".chx-reveal").forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  return (
    <article ref={root} className="chx-site" style={style} dir={en ? "ltr" : "rtl"} lang={language}>
      <section className="chx-hero-card">
        <ChateauCard draft={draft} en={en} />
      </section>

      <InviteParents draft={draft} language={language} palette={{ paper: "#F5F2EA", ink: "#1E4030", gold: "#8A7542", soft: "#5A7A60" }} />

      <section className="chx-sec chx-reveal chx-countdown-sec">
        <div className="chx-countdown-bg">
          <img src="/chateau/roses_top.jpg" alt="" className="chx-roses-bg" />
        </div>
        <div className="chx-countdown-content">
          <span className="chx-kicker">{en ? "Our joy is complete with you" : "فرحتنا تكمل بوجودكم"}</span>
          <h2 className="chx-script-title">{en ? "Counting down to our day" : "باقي على فرحتنا"}</h2>
          {validDate ? (
            <>
              <p className="chx-subhead">{new Date(`${draft.date}T00:00:00`).toLocaleDateString(en ? "en-US" : "ar-EG", { day: "numeric", month: "long", year: "numeric" })}</p>
              <Countdown draft={draft} language={language} />
            </>
          ) : (
            <p className="chx-body-text">{en ? "We can’t wait for the day that brings us together." : "مستنيين اليوم اللي يجمعنا بيكم"}</p>
          )}
          <div className="chx-lights-divider">
            <img src="/chateau/fairy_lights_strip.jpg" alt="" className="chx-lights-img" />
          </div>
        </div>
      </section>

      <section className="chx-sec chx-reveal chx-reception-sec chx-opening-sec">
        <div className="chx-reception-copy">
          <span className="chx-kicker">{en ? "Our story begins" : "بداية فرحتنا"}</span>
          <p className="chx-body-text">{draft.opening || (en ? "And among His signs is that He created for you spouses from among yourselves so that you may find comfort in them." : "ومن آياته أن خلق لكم من أنفسكم أزواجًا لتسكنوا إليها وجعل بينكم مودة ورحمة")}</p>
        </div>
      </section>

      <PhotoMoments draft={draft} preview={preview} en={en} />

      <section className="chx-sec chx-reveal chx-reception-sec">
          <img src="/chateau/orangerie_illustration.jpg" alt="" className="chx-venue-illustration" />
          <div className="chx-reception-copy">
            <span className="chx-kicker">{en ? "Join us for the celebration" : "مستنيينكم تشاركونا"}</span>
            <h2 className="chx-script-title">{en ? "Date & venue" : "ميعادنا ومكاننا"}</h2>
            {validDate ? <p className="chx-body-text">{formatArabicDate(draft.date)}</p> : null}
            {draft.time ? <p className="chx-time-display">{formatTime(draft.time, language)}</p> : null}
            <p className="chx-body-meta">
              {[draft.venue || (en ? "Event venue" : "مكان الحفل"), draft.venueAddress, draft.city].filter(Boolean).join(" — ")}
            </p>
            {locationNotice ? <p className="chx-body-text" role="status">{locationNotice}</p> : null}
            <div className="chx-btn-row">
              {hasMap ? (
                <>
                  <a href={locationUrl} target="_blank" rel="noreferrer" className="chx-btn">{en ? "Open location ⌖" : "فتح اللوكيشن ⌖"}</a>
                  <button type="button" onClick={shareLocation} className="chx-btn">{en ? "Share location ↗" : "مشاركة اللوكيشن ↗"}</button>
                  <button type="button" onClick={copyLocation} className="chx-btn">{en ? "Copy location link" : "نسخ رابط اللوكيشن"}</button>
                </>
              ) : null}
              {validDate ? (
                <button type="button" onClick={() => downloadIcs(draft)} className="chx-btn">{en ? "＋ Add to calendar" : "＋ أضف الموعد إلى التقويم"}</button>
              ) : null}
            </div>
            {hasMap ? <VenueMap draft={draft} /> : null}
          </div>
      </section>

      {rsvp ? (
        <section className="chx-sec chx-reveal chx-rsvp-sec">
          <img src="/chateau/dove_rsvp.jpg" alt="" className="chx-dove-img" />
          <h2 className="chx-script-title">{en ? "RSVP" : "تأكيد الحضور"}</h2>
          <p className="chx-body-text">{en ? "Please let us know if you can join our celebration." : "يسعدنا تأكيد حضوركم ومشاركتنا فرحتنا"}</p>
          <div className="chx-rsvp-wrapper">{rsvp}</div>
        </section>
      ) : null}

    </article>
  )
}
