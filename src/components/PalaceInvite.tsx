import { useEffect, useRef, useState } from "react"
import { mapLink } from "../lib/maps"
import type { InviteDraft } from "../types"
import { InviteAdditions } from "./InviteAdditions"
import { downloadIcs } from "./SiteInvite"
import { VenueMap } from "./VenueMap"
import "../palace.css"

const palette = { paper: "#1c120d", ink: "#f3e6d2", gold: "#e8b45a", soft: "#c9b59a" }

function PalaceArt() {
  return (
    <svg className="palace-art" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <ellipse cx="200" cy="120" rx="170" ry="150" fill="#ffbe55" opacity=".07" />
      <ellipse cx="200" cy="120" rx="100" ry="90" fill="#ffbe55" opacity=".09" />
      <g fill="none" stroke="#e8b45a" strokeOpacity=".22" strokeWidth="2">
        <path d="M45 800V290C45 170 120 100 200 70C280 100 355 170 355 290V800" />
        <path d="M65 800V296C65 192 128 128 200 98C272 128 335 192 335 296V800" />
        <path d="M18 800V240M382 800V240M4 240H32M368 240H396" />
        <path d="M200 0V80M150 105Q200 165 250 105M168 90Q200 130 232 90" />
      </g>
      <g fill="#ffd58a" fillOpacity=".7">
        <circle cx="150" cy="102" r="4" /><circle cx="174" cy="126" r="3" /><circle cx="200" cy="138" r="5" /><circle cx="226" cy="126" r="3" /><circle cx="250" cy="102" r="4" />
      </g>
    </svg>
  )
}

const Orn = () => <div className="palace-orn" aria-hidden="true">✦</div>

const longDate = (date: string, en: boolean) =>
  date ? new Date(`${date}T00:00:00`).toLocaleDateString(en ? "en-US" : "ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : ""

/** واجهة الدعوة: القوس والنجفة والأسامي. thumb = صورة المعرض من غير أسامي. */
export function PalaceHero({ draft, en = false, thumb = false }: { draft: InviteDraft; en?: boolean; thumb?: boolean }) {
  return (
    <header className={`palace-hero${thumb ? " is-thumb" : ""}`} dir={en ? "ltr" : "rtl"}>
      <PalaceArt />
      <div className="palace-step">
        <p className="palace-kicker">{en ? "Wedding invitation" : draft.occasion === "فرح" || !draft.occasion ? "دعوة زفاف" : `دعوة ${draft.occasion}`}</p>
        <Orn />
      </div>
      {thumb ? null : <>
        <div className="palace-step">
          <h1><span>{draft.groom || (en ? "Groom" : "العريس")}</span><i>{en ? "&" : "و"}</i><span>{draft.bride || (en ? "Bride" : "العروسة")}</span></h1>
          <Orn />
        </div>
        <div className="palace-step">
          <p className="palace-message">{draft.message || (en ? "Join us in celebrating" : "ندعوكم لحضور حفل زفافنا")}</p>
          <p className="palace-date">{longDate(draft.date, en)}</p>
        </div>
        <span className="palace-arrow" aria-hidden="true">↓</span>
      </>}
    </header>
  )
}

function Countdown({ draft, en }: { draft: InviteDraft; en: boolean }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const target = new Date(`${draft.date}T${draft.time || "00:00"}:00`).getTime()
  if (!draft.date || Number.isNaN(target)) return null
  const left = Math.max(0, target - now)
  const units = [
    [Math.floor(left / 86400000), en ? "Days" : "أيام"],
    [Math.floor((left % 86400000) / 3600000), en ? "Hours" : "ساعات"],
    [Math.floor((left % 3600000) / 60000), en ? "Minutes" : "دقائق"],
    [Math.floor((left % 60000) / 1000), en ? "Seconds" : "ثواني"],
  ] as const
  return (
    <section className="palace-sec">
      <h2>{en ? "Counting down" : "العد التنازلي لليلة العمر"}</h2><Orn />
      <div className="palace-count">
        {units.map(([value, label]) => <div className="palace-frame" key={label}><b>{String(value).padStart(2, "0")}</b><span>{label}</span></div>)}
      </div>
    </section>
  )
}

type Props = {
  draft: InviteDraft
  language?: "ar" | "en"
  preview?: boolean
  inviteId?: string | null
  guestName?: string
  shareUrl: string
}

/** صفحة دعوة «القصر الذهبي» كاملة. */
export function PalaceInvite({ draft, language = "ar", preview = false, inviteId, guestName = "", shareUrl }: Props) {
  const en = language === "en"
  const root = useRef<HTMLDivElement>(null)
  const gallery = draft.gallery.split(/\s+/).filter(Boolean)
  // من غير صور ولا قصة القسم بيختفي، والمعاينة بتوريه بأماكن فاضية
  const showStory = preview || Boolean(draft.story.trim() || draft.photoOne || draft.photoTwo)
  const shots = gallery.length ? gallery : preview ? ["", ""] : []
  const story = draft.story.trim() || (preview ? "وفي يوم كتبه القدر، التقت القلوب لتبدأ حكاية عمر." : "")
  // المعاينة بتعرض صور تجريبية لو مفيش صور مرفوعة. دعوة العميل بتعرض صوره هو بس
  const ovals = [
    [draft.photoOne || (preview ? "/kid-girl.jpg" : ""), draft.bride],
    [draft.photoTwo || (preview ? "/kid-boy.jpg" : ""), draft.groom],
  ].filter(([src]) => src)
  const time = draft.time ? new Date(`2000-01-01T${draft.time}:00`).toLocaleTimeString(en ? "en-US" : "ar-EG", { hour: "numeric", minute: "2-digit" }) : ""

  useEffect(() => {
    const items = root.current?.querySelectorAll(".palace-sec, .palace-shot")
    if (!items || !("IntersectionObserver" in window)) return
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-on"); observer.unobserve(entry.target) }
    }), { threshold: 0.08 })
    items.forEach((item) => { item.classList.add("palace-reveal"); observer.observe(item) })
    return () => observer.disconnect()
  }, [shots.length, showStory])

  return (
    <div ref={root} className="palace-page" dir={en ? "ltr" : "rtl"} lang={language}>
      <PalaceHero draft={draft} en={en} />
      {guestName ? <p className="palace-guest">{en ? `Welcome ${guestName}` : `أهلًا ${guestName}، مستنيينك تشاركنا فرحتنا`}</p> : null}

      {showStory ? (
        <section className="palace-sec">
          <h2>{en ? "Our story" : "قصتنا"}</h2><Orn />
          {ovals.length ? <div className="palace-ovals">
            {ovals.map(([src, name], index) => (
              <figure key={index}>
                <div className="palace-oval"><img src={src} alt={name} loading="lazy" /></div>
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div> : null}
          {story ? <p className="palace-story">{story}</p> : null}
        </section>
      ) : null}

      {shots.length ? (
        <div className="palace-gallery">
          <h2>{en ? "Our memories" : "ذكرياتنا"}</h2><Orn />
          {shots.map((src, index) => <div className="palace-shot palace-frame" key={index}>{src ? <img src={src} alt={en ? "Memory" : "صورة من ذكرياتنا"} loading="lazy" /> : <span>صورة</span>}</div>)}
        </div>
      ) : null}

      <section className="palace-sec">
        <h2>{en ? "The celebration" : "تفاصيل الحفل"}</h2><Orn />
        <div className="palace-frame palace-details">
          {draft.hosts ? <p className="palace-gold">{draft.hosts}</p> : null}
          {draft.groomFather || draft.brideFather ? <p>{[draft.groomFather, draft.brideFather].filter(Boolean).join(en ? " & " : " و ")}</p> : null}
          <p>{longDate(draft.date, en)}</p>
          {time ? <p className="palace-gold">{en ? time : `الساعة ${time}`}</p> : null}
          <hr />
          <p>{[draft.venue, draft.city].filter(Boolean).join(" — ")}</p>
          {draft.date ? <><hr /><button type="button" className="palace-btn" onClick={() => downloadIcs(draft)}>{en ? "Add to calendar" : "أضف إلى التقويم"}</button></> : null}
        </div>
      </section>

      <Countdown draft={draft} en={en} />

      <InviteAdditions draft={draft} language={language} preview={preview} inviteId={inviteId} guestName={guestName} shareUrl={shareUrl} palette={palette} showParents={false} />

      <section className="palace-sec">
        <h2>{en ? "Location" : "الموقع"}</h2><Orn />
        <VenueMap draft={draft} />
        <a className="palace-btn is-line" href={mapLink(draft)} target="_blank" rel="noreferrer">{en ? "Open map" : "افتح في الخرائط"}</a>
      </section>

      <footer className="palace-footer">
        <Orn />
        <p>{en ? "With love and gratitude" : "بكل الحب والامتنان"}</p>
        <strong>{draft.groom} {en ? "&" : "و"} {draft.bride}</strong>
      </footer>
    </div>
  )
}
